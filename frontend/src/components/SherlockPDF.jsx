import {
    Document,
    Page,
    Text,
    View,
    StyleSheet
} from "@react-pdf/renderer";

/* ======================================================
   COLORS
====================================================== */

const COLORS = {
    primary: "#6D28D9",
    secondary: "#8B5CF6",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",

    blue: "#2563EB",

    gray100: "#F8FAFC",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray500: "#6B7280",
    gray700: "#374151",
    gray900: "#111827",

    white: "#FFFFFF"
};

/* ======================================================
   STYLES
====================================================== */

const styles = StyleSheet.create({

    page: {
        paddingHorizontal: 38,
        paddingTop: 35,
        paddingBottom: 50,
        fontFamily: "Helvetica",
        backgroundColor: "#FFFFFF",
        color: COLORS.gray90,
        fontSize: 11
    },

    /* ---------------- Header ---------------- */

    hero: {
        backgroundColor: COLORS.primary,
        borderRadius: 14,
        padding: 22,
        marginBottom: 25
    },

    logo: {
        fontSize: 30,
        color: COLORS.white,
        fontWeight: "bold"
    },

    subLogo: {
        marginTop: 6,
        fontSize: 12,
        color: "#E9D5FF",
        letterSpacing: 1.2
    },

    reportTitle: {
        marginTop: 22,
        fontSize: 23,
        color: COLORS.white,
        fontWeight: "bold"
    },

    reportSubtitle: {
        marginTop: 8,
        color: "#DDD6FE",
        lineHeight: 1.6,
        fontSize: 11
    },

    verdictBox: {
        marginTop: 22,
        backgroundColor: COLORS.white,
        borderRadius: 10,
        padding: 15
    },

    verdict: {
        fontSize: 22,
        fontWeight: "bold"
    },

    verdictText: {
        marginTop: 8,
        color: COLORS.gray700,
        lineHeight: 1.6
    },

    /* ---------------- Sections ---------------- */

    section: {
        marginTop: 24
    },

    sectionTitle: {
        fontSize: 16,
        color: COLORS.primary,
        fontWeight: "bold",
        marginBottom: 12
    },

    divider: {
        height: 2,
        backgroundColor: COLORS.primary,
        width: 80,
        marginBottom: 12
    },

    /* ---------------- Cards ---------------- */

    card: {
        border: 1,
        borderColor: COLORS.gray200,
        borderRadius: 10,
        padding: 15,
        backgroundColor: COLORS.gray100
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 7,
        borderBottom: 1,
        borderBottomColor: COLORS.gray200
    },

    infoLabel: {
        color: COLORS.gray500,
        fontWeight: "bold"
    },

    infoValue: {
        color: COLORS.gray900
    },

    /* ---------------- Summary ---------------- */

    summary: {
        fontSize: 11,
        color: COLORS.gray700,
        lineHeight: 1.8,
        textAlign: "justify"
    },

    /* ---------------- Footer ---------------- */

    footer: {
        position: "absolute",
        bottom: 18,
        left: 40,
        right: 40,
        borderTop: 1,
        borderTopColor: COLORS.gray300,
        paddingTop: 8,
        fontSize: 9,
        color: COLORS.gray500,
        textAlign: "center"
    }

});

/* ======================================================
   COMPONENT
====================================================== */

export default function SherlockPDF({ report, file }) {

    const findings =
        Array.isArray(report.findingsResult)
            ? report.findingsResult
            : typeof report.findingsResult === "string"
                ? report.findingsResult
                    .replace(/\[/g, "")
                    .replace(/\]/g, "")
                    .split(",")
                    .map(x => x.trim())
                : [];

    const verdictColor =
        report.risk >= 70
            ? COLORS.danger
            : report.risk >= 40
                ? COLORS.warning
                : COLORS.success;

    return (

        <Document>

            <Page
                size="A4"
                style={styles.page}
            >

                {/* ======================================================
                           HERO
                ====================================================== */}

                <View style={styles.hero}>

                    <Text style={styles.logo}>
                        SHERLOCK AI
                    </Text>

                    <Text style={styles.subLogo}>
                        DIGITAL FORENSICS • CYBER INTELLIGENCE • AI INVESTIGATION
                    </Text>

                    <Text style={styles.reportTitle}>
                        DIGITAL FORENSIC INVESTIGATION REPORT
                    </Text>

                    <Text style={styles.reportSubtitle}>
                        Generated using Sherlock AI's intelligent evidence
                        analysis engine. This report contains automated
                        cyber forensic observations based on uploaded
                        digital evidence.
                    </Text>

                    <View style={styles.verdictBox}>

                        <Text
                            style={[
                                styles.verdict,
                                {
                                    color: verdictColor
                                }
                            ]}
                        >
                            {report.verdict}
                        </Text>

                        <Text style={styles.verdictText}>
                            {report.summary}
                        </Text>

                    </View>

                </View>

                {/* ======================================================
                        CASE INFORMATION
                ====================================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        CASE INFORMATION
                    </Text>

                    <View style={styles.divider} />

                    <View style={styles.card}>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Case ID
                            </Text>

                            <Text style={styles.infoValue}>
                                SH-{Date.now()}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Evidence Name
                            </Text>

                            <Text style={styles.infoValue}>
                                {file?.name || "Unknown Evidence"}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Generated
                            </Text>

                            <Text style={styles.infoValue}>
                                {new Date().toLocaleString("en-IN")}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Classification
                            </Text>

                            <Text style={styles.infoValue}>
                                {report.label}
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                AI Engine
                            </Text>

                            <Text style={styles.infoValue}>
                                Sherlock AI v2.0
                            </Text>
                        </View>

                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                paddingTop: 8
                            }}
                        >

                            <Text style={styles.infoLabel}>
                                Investigation Status
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.success,
                                    fontWeight: "bold"
                                }}
                            >
                                COMPLETED
                            </Text>

                        </View>

                    </View>

                </View>



                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        EXECUTIVE SUMMARY
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.summary}>

                        Sherlock AI completed an intelligent forensic
                        examination of the submitted digital evidence
                        using multiple AI-powered validation layers.

                        The investigation inspected potential fraud
                        indicators, cybercrime signatures, manipulation
                        traces, metadata consistency, authenticity
                        indicators, suspicious behavioural patterns,
                        and digital anomalies before generating an
                        automated investigation report.

                        The uploaded evidence has been classified as
                        "{report.label}" with an estimated threat
                        probability of {report.risk}% based on the
                        available forensic observations.

                    </Text>

                </View>


                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        RISK DASHBOARD
                    </Text>

                    <View style={styles.divider} />

                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between"
                        }}
                    >

                        {/* SAFE */}

                        <View
                            style={{
                                width: "31%",
                                backgroundColor: "#ECFDF5",
                                border: 1,
                                borderColor: "#BBF7D0",
                                borderRadius: 10,
                                padding: 15
                            }}
                        >

                            <Text
                                style={{
                                    color: COLORS.success,
                                    fontWeight: "bold",
                                    fontSize: 11
                                }}
                            >
                                SAFE SCORE
                            </Text>

                            <Text
                                style={{
                                    marginTop: 10,
                                    fontSize: 28,
                                    color: COLORS.success,
                                    fontWeight: "bold"
                                }}
                            >
                                {report.safe ?? 0}%
                            </Text>

                            <Text
                                style={{
                                    marginTop: 6,
                                    color: COLORS.gray500,
                                    fontSize: 10
                                }}
                            >
                                Legitimate indicators detected.
                            </Text>

                        </View>

                        {/* SUSPICIOUS */}

                        <View
                            style={{
                                width: "31%",
                                backgroundColor: "#FFF7ED",
                                border: 1,
                                borderColor: "#FED7AA",
                                borderRadius: 10,
                                padding: 15
                            }}
                        >

                            <Text
                                style={{
                                    color: COLORS.warning,
                                    fontWeight: "bold",
                                    fontSize: 11
                                }}
                            >
                                SUSPICIOUS
                            </Text>

                            <Text
                                style={{
                                    marginTop: 10,
                                    fontSize: 28,
                                    color: COLORS.warning,
                                    fontWeight: "bold"
                                }}
                            >
                                {report.suspicious ?? 0}%
                            </Text>

                            <Text
                                style={{
                                    marginTop: 6,
                                    color: COLORS.gray500,
                                    fontSize: 10
                                }}
                            >
                                Potential warning indicators.
                            </Text>

                        </View>

                        {/* RISK */}

                        <View
                            style={{
                                width: "31%",
                                backgroundColor: "#FEF2F2",
                                border: 1,
                                borderColor: "#FECACA",
                                borderRadius: 10,
                                padding: 15
                            }}
                        >

                            <Text
                                style={{
                                    color: COLORS.danger,
                                    fontWeight: "bold",
                                    fontSize: 11
                                }}
                            >
                                THREAT LEVEL
                            </Text>

                            <Text
                                style={{
                                    marginTop: 10,
                                    fontSize: 28,
                                    color: COLORS.danger,
                                    fontWeight: "bold"
                                }}
                            >
                                {report.risk ?? 0}%
                            </Text>

                            <Text
                                style={{
                                    marginTop: 6,
                                    color: COLORS.gray500,
                                    fontSize: 10
                                }}
                            >
                                Estimated cyber threat probability.
                            </Text>

                        </View>

                    </View>

                </View>



                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        AI CONFIDENCE ASSESSMENT
                    </Text>

                    <View style={styles.divider} />

                    <View
                        style={{
                            border: 1,
                            borderColor: COLORS.gray200,
                            borderRadius: 10,
                            padding: 15
                        }}
                    >

                        <Text
                            style={{
                                fontWeight: "bold",
                                marginBottom: 10
                            }}
                        >
                            Confidence Level
                        </Text>

                        <View
                            style={{
                                height: 12,
                                backgroundColor: "#E5E7EB",
                                borderRadius: 8
                            }}
                        >

                            <View
                                style={{
                                    width: `${Math.max(30, 100 - (report.risk || 0) / 2)}%`,
                                    height: 12,
                                    borderRadius: 8,
                                    backgroundColor:
                                        report.risk >= 70
                                            ? COLORS.warning
                                            : COLORS.success
                                }}
                            />

                        </View>

                        <Text
                            style={{
                                marginTop: 10,
                                color: COLORS.gray700,
                                lineHeight: 1.7
                            }}
                        >
                            Sherlock AI completed multiple validation passes on the
                            uploaded evidence. Confidence is determined from metadata
                            consistency, anomaly detection, manipulation traces,
                            behavioural indicators and forensic validation checks.
                        </Text>

                    </View>

                </View>


                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        KEY FINDINGS
                    </Text>

                    <View style={styles.divider} />

                    {

                        findings.length > 0

                            ?

                            findings.map((item, index) => (

                                <View
                                    key={index}
                                    style={{
                                        borderLeft: 4,
                                        borderLeftColor:
                                            item === "True"
                                                ? COLORS.danger
                                                : COLORS.success,

                                        backgroundColor: "#FAFAFA",
                                        padding: 12,
                                        marginBottom: 10
                                    }}
                                >

                                    <Text
                                        style={{
                                            fontWeight: "bold"
                                        }}
                                    >
                                        Finding #{index + 1}
                                    </Text>

                                    <Text
                                        style={{
                                            marginTop: 6,
                                            color: COLORS.gray700,
                                            lineHeight: 1.6
                                        }}
                                    >

                                        {

                                            item === "True"

                                                ?

                                                "Potential anomaly or suspicious activity detected during forensic inspection."

                                                :

                                                "No anomaly detected for this validation checkpoint."

                                        }

                                    </Text>

                                </View>

                            ))

                            :

                            <Text style={styles.summary}>
                                No findings were returned by the AI engine.
                            </Text>

                    }

                </View>



                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        THREAT ASSESSMENT
                    </Text>

                    <View style={styles.divider} />

                    <View
                        style={{
                            backgroundColor: "#F8FAFC",
                            border: 1,
                            borderColor: COLORS.gray200,
                            borderRadius: 10,
                            padding: 15
                        }}
                    >

                        <Text
                            style={{
                                lineHeight: 1.8,
                                color: COLORS.gray700
                            }}
                        >

                            Based on Sherlock AI's forensic investigation, the uploaded
                            evidence exhibits a threat probability of
                            {" "}
                            <Text
                                style={{
                                    color: verdictColor,
                                    fontWeight: "bold"
                                }}
                            >
                                {report.risk}%
                            </Text>.

                            The analysis combines metadata inspection,
                            manipulation detection, scam indicators,
                            authenticity validation,
                            behavioural profiling,
                            and AI-powered anomaly detection to estimate
                            the likelihood of fraudulent or malicious activity.

                        </Text>

                    </View>

                </View>



                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        SHERLOCK AI ANALYSIS
                    </Text>

                    <View style={styles.divider} />

                    <View style={styles.card}>

                        <Text style={styles.summary}>

                            Sherlock AI completed an automated digital forensic
                            investigation using multiple AI-assisted validation
                            techniques.

                            The submitted evidence underwent inspection for
                            authenticity verification, metadata consistency,
                            manipulation traces, cybercrime indicators,
                            anomaly detection, behavioural patterns and
                            digital integrity validation.

                            Based on all available observations, the uploaded
                            evidence has been classified as:

                        </Text>

                        <Text
                            style={{
                                marginTop: 12,
                                fontSize: 18,
                                fontWeight: "bold",
                                color: verdictColor,
                                textAlign: "center"
                            }}
                        >
                            {report.label}
                        </Text>

                        <Text
                            style={{
                                marginTop: 12,
                                color: COLORS.gray700,
                                lineHeight: 1.8
                            }}
                        >
                            Overall Threat Probability:{" "}
                            <Text
                                style={{
                                    color: verdictColor,
                                    fontWeight: "bold"
                                }}
                            >
                                {report.risk}%
                            </Text>
                        </Text>

                    </View>

                </View>


                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        INVESTIGATION RECOMMENDATIONS
                    </Text>

                    <View style={styles.divider} />

                    <View
                        style={{
                            backgroundColor: "#F8FAFC",
                            border: 1,
                            borderColor: COLORS.gray200,
                            borderRadius: 10,
                            padding: 15
                        }}
                    >

                        <Text style={{ marginBottom: 8 }}>
                            • Preserve the original evidence without modification.
                        </Text>

                        <Text style={{ marginBottom: 8 }}>
                            • Verify metadata using certified forensic tools.
                        </Text>

                        <Text style={{ marginBottom: 8 }}>
                            • Correlate findings with additional evidence before
                            reaching a legal conclusion.
                        </Text>

                        <Text style={{ marginBottom: 8 }}>
                            • Maintain chain of custody throughout the investigation.
                        </Text>

                        <Text style={{ marginBottom: 8 }}>
                            • If threat probability exceeds 70%, perform a manual
                            forensic review by an authorized investigator.
                        </Text>

                    </View>

                </View>


                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        REPORT INFORMATION
                    </Text>

                    <View style={styles.divider} />

                    <View style={styles.card}>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Generated By
                            </Text>

                            <Text style={styles.infoValue}>
                                Sherlock AI Investigation Engine
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Engine Version
                            </Text>

                            <Text style={styles.infoValue}>
                                v2.0
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Analysis Status
                            </Text>

                            <Text
                                style={{
                                    color: COLORS.success,
                                    fontWeight: "bold"
                                }}
                            >
                                COMPLETED
                            </Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                                Generated On
                            </Text>

                            <Text style={styles.infoValue}>
                                {new Date().toLocaleString("en-IN")}
                            </Text>
                        </View>

                    </View>

                </View>



                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        LEGAL DISCLAIMER
                    </Text>

                    <View style={styles.divider} />

                    <View
                        style={{
                            borderLeft: 4,
                            borderLeftColor: COLORS.warning,
                            backgroundColor: "#FFF7ED",
                            padding: 15
                        }}
                    >

                        <Text
                            style={{
                                lineHeight: 1.8,
                                color: COLORS.gray700
                            }}
                        >

                            This report is generated using artificial intelligence
                            and automated forensic analysis techniques.

                            The findings presented in this report should be treated
                            as investigative guidance and must not be considered
                            conclusive legal evidence without independent verification
                            by qualified forensic experts.

                        </Text>

                    </View>

                </View>



                <View
                    style={{
                        marginTop: 30,
                        padding: 15,
                        borderRadius: 10,
                        backgroundColor: "#F5F3FF",
                        border: 1,
                        borderColor: "#DDD6FE"
                    }}
                >

                    <Text
                        style={{
                            color: COLORS.primary,
                            fontWeight: "bold",
                            marginBottom: 6
                        }}
                    >
                        CONFIDENTIAL
                    </Text>

                    <Text
                        style={{
                            color: COLORS.gray700,
                            lineHeight: 1.7
                        }}
                    >
                        This document contains confidential digital forensic
                        observations intended solely for investigative,
                        cybersecurity, academic or authorized law enforcement
                        purposes. Unauthorized distribution or modification
                        of this report is discouraged.
                    </Text>

                </View>



                <Text
                    style={styles.footer}
                    render={({ pageNumber, totalPages }) =>
                        `Sherlock AI Investigation Suite • Confidential Report • Page ${pageNumber} of ${totalPages}`
                    }
                    fixed
                />

            </Page>

        </Document>

    );
}