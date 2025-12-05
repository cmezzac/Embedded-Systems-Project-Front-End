import React, { useEffect, useState } from "react";

interface SensorData {
    waterClarity: string;
    isLeakDetected: boolean;
    pHLevel: number;
}

export default function Dashboard() {
    const [data, setData] = useState<SensorData | null>(null);

    const fetchData = () => {
        fetch("https://embedded-systems-project-production.up.railway.app/api/data")
            .then((res) => res.json())
            .then((json) => setData(json))
            .catch((err) => console.error("Error fetching data:", err));
    };

    // POLLING every 1 second
    useEffect(() => {
        fetchData(); // fetch immediately
        const interval = setInterval(fetchData, 1000);
        return () => clearInterval(interval);
    }, []);

    if (!data) return <p>Loading...</p>;

    const { waterClarity, isLeakDetected, pHLevel } = data;

    // BAD conditions
    const badClarity = waterClarity !== "Safe";
    const badLeak = isLeakDetected === true;
    const badPH = !(pHLevel >= 4.8 && pHLevel <= 9.2);

    const allGood = !badClarity && !badLeak && !badPH;

    return (
        <div style={styles.page}>
            <h1 style={styles.title}>Water System Dashboard</h1>

            <div style={styles.grid}>

                {/* BAD tiles only */}
                {badClarity && (
                    <div style={{ ...styles.card, border: "4px solid #ff4d4d" }}>
                        <h3 style={styles.label}>Water Clarity</h3>
                        <p style={{ ...styles.value, color: "#ff4d4d" }}>{waterClarity}</p>
                    </div>
                )}

                {badLeak && (
                    <div style={{ ...styles.card, border: "4px solid #4da6ff" }}>
                        <h3 style={styles.label}>Leak Status</h3>
                        <p style={{ ...styles.value, color: "#4da6ff" }}>Leak Detected</p>
                    </div>
                )}

                {badPH && (
                    <div style={{ ...styles.card, border: "4px solid #ffe066" }}>
                        <h3 style={styles.label}>pH Level</h3>
                        <p style={{ ...styles.value, color: "#ffe066" }}>{pHLevel}</p>
                    </div>
                )}

                {/* ALWAYS show the overall status */}
                <div
                    style={{
                        ...styles.card,
                        border: allGood
                            ? "2px solid rgba(76, 175, 80, 0.6)"   // green thin
                            : "4px solid rgba(255, 77, 77, 0.9)", // red bold when bad
                    }}
                >
                    <h3 style={styles.label}>Overall Status</h3>
                    <p
                        style={{
                            ...styles.value,
                            color: allGood ? "#4CAF50" : "#ff4d4d",
                        }}
                    >
                        {allGood ? "All Systems Normal" : "SYSTEM ALERT"}
                    </p>
                </div>

            </div>
        </div>
    );
}

/* ------------------ Styles ------------------ */

const styles: { [key: string]: React.CSSProperties } = {
    page: {
        minHeight: "100vh",
        padding: "20px",
        fontFamily: "'Inter', sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    title: {
        fontSize: "32px",
        fontWeight: 700,
        marginBottom: "25px",
    },
    grid: {
        display: "grid",
        gap: "20px",
        maxWidth: "900px",
        width: "100%",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    },
    card: {
        padding: "25px",
        borderRadius: "18px",
        backdropFilter: "blur(14px)",
        background: "rgba(255,255,255,0.08)",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        textAlign: "center",
        transition: "0.25s ease",
    },
    label: {
        fontSize: "17px",
        opacity: 0.75,
    },
    value: {
        fontSize: "30px",
        fontWeight: 700,
    },
};
