import { useState, useEffect, useRef } from "react";
import { pdf } from "@react-pdf/renderer";
import "./SherlockScan.css";
import { PDFDownloadLink } from "@react-pdf/renderer";
import SherlockPDF from "../components/SherlockPDF";
/* ── Constants ─────────────────────────────────────────── */

const FILE_TYPES = [
    { icon: "ti ti-photo", label: "Images", ext: "JPG, PNG, WEBP, GIF" },
    { icon: "ti ti-file-type-pdf", label: "PDFs & Documents", ext: "PDF, DOC, DOCX, TXT" },
    { icon: "ti ti-video", label: "Video", ext: "MP4, MOV, AVI" },
    { icon: "ti ti-music", label: "Audio", ext: "MP3, WAV, M4A" },
    { icon: "ti ti-message-2", label: "Chat Screenshots", ext: "PNG, JPG" },
];

const INVESTIGATION_STEPS = [
    { icon: "ti-upload", text: "Uploading evidence to secure vault…" },
    { icon: "ti-fingerprint", text: "Extracting digital fingerprints…" },
    { icon: "ti-file-search", text: "Reading embedded text & metadata…" },
    { icon: "ti-link", text: "Inspecting embedded URLs…" },
    { icon: "ti-shield-search", text: "Cross-referencing threat database…" },
    { icon: "ti-atom", text: "Searching known fraud patterns…" },
    { icon: "ti-brain", text: "Consulting Sherlock's neural network…" },
    { icon: "ti-gavel", text: "Building forensic case file…" },
];

const FINDINGS = [
    { icon: "ti-photo-search", label: "Reverse Image Check" },
    { icon: "ti-file-text", label: "OCR Text Analysis" },
    { icon: "ti-binary", label: "Metadata Extraction" },
    { icon: "ti-link", label: "URL Inspection" },
    { icon: "ti-brain", label: "AI Scam Detection" },
    { icon: "ti-database-search", label: "Similar Scam Match" },
];

const VERDICT_UI = {
    safe: {
        icon: "ti ti-shield-check",
        cls: "verdict-safe",
    },
    suspicious: {
        icon: "ti ti-eye",
        cls: "verdict-warn",
    },
    danger: {
        icon: "ti ti-skull",
        cls: "verdict-danger",
    },
};

/* ── Risk Donut Chart ──────────────────────────────────── */

function RiskChart({ data, color }) {
    const [animated, setAnimated] = useState(false);
    const size = 160, cx = 80, cy = 80, R = 62, r = 42;

    useEffect(() => {
        const t = setTimeout(() => setAnimated(true), 150);
        return () => clearTimeout(t);
    }, []);

    const segments = [
        { value: Number(data?.risk ?? 0), color, label: "Risk" },
        { value: Number(data?.safe ?? 0), color: "#10b981", label: "Safe" },
        { value: Number(data?.suspicious ?? 0), color: "#475569", label: "Suspicious" },
    ];

    const toRad = (a) => ((a - 90) * Math.PI) / 180;
    let cum = 0;
    const total = Math.max(
        segments.reduce((s, d) => s + d.value, 0),
        1
    );

    const arcPath = (s, e, or, ir) => {
        const x1 = cx + or * Math.cos(toRad(s)), y1 = cy + or * Math.sin(toRad(s));
        const x2 = cx + or * Math.cos(toRad(e)), y2 = cy + or * Math.sin(toRad(e));
        const x3 = cx + ir * Math.cos(toRad(e)), y3 = cy + ir * Math.sin(toRad(e));
        const x4 = cx + ir * Math.cos(toRad(s)), y4 = cy + ir * Math.sin(toRad(s));
        const lg = e - s > 180 ? 1 : 0;
        return `M${x1} ${y1} A${or} ${or} 0 ${lg} 1 ${x2} ${y2} L${x3} ${y3} A${ir} ${ir} 0 ${lg} 0 ${x4} ${y4}Z`;
    };

    return (
        <div className="risk-chart-wrap">
            <svg width={size} height={size}>
                {segments.map((seg, i) => {
                    const sa = (cum / total) * 360;
                    cum += seg.value;
                    const ea = (cum / total) * 360;
                    return (
                        <path key={i}
                            d={arcPath(sa, ea, R, r)}
                            fill={seg.color}
                            opacity={animated ? 0.92 : 0}
                            style={{ transition: `opacity 0.5s ease ${i * 0.18}s` }}
                        />
                    );
                })}
                <text x={cx} y={cy - 7} textAnchor="middle" className="chart-pct" fill={color}>{data.risk}%</text>
                <text x={cx} y={cy + 10} textAnchor="middle" className="chart-sub" fill="#64748b">risk</text>
            </svg>
            <div className="chart-legend">
                {segments.map((s) => (
                    <div className="legend-item" key={s.label}>
                        <span className="legend-dot" style={{ background: s.color }} />
                        <span>{s.label}</span>
                        <span className="legend-val">{s.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── File Preview ──────────────────────────────────────── */

function FilePreview({ file }) {
    const [open, setOpen] = useState(false);
    const [imgUrl, setImgUrl] = useState(null);

    useEffect(() => {
        if (file?.type.startsWith("image/")) {
            const u = URL.createObjectURL(file);
            setImgUrl(u);
            return () => URL.revokeObjectURL(u);
        }
    }, [file]);

    if (!file) return null;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    const isAudio = file.type.startsWith("audio/");

    return (
        <div className="preview-card">
            <div className="preview-header" onClick={() => setOpen(!open)}>
                <div className="preview-title">
                    <i className="ti ti-eye" /> Evidence Preview
                </div>
                <i className={`ti ${open ? "ti-chevron-up" : "ti-chevron-down"}`} />
            </div>

            {open && (
                <div className="preview-body">
                    {isImage && imgUrl && (
                        <img src={imgUrl} className="preview-img" alt="Evidence preview" />
                    )}
                    {isVideo && (
                        <video className="preview-video" controls>
                            <source src={URL.createObjectURL(file)} />
                        </video>
                    )}
                    {isAudio && (
                        <div className="preview-audio-wrap">
                            <i className="ti ti-music preview-audio-icon" />
                            <audio controls className="preview-audio">
                                <source src={URL.createObjectURL(file)} />
                            </audio>
                        </div>
                    )}
                    {!isImage && !isVideo && !isAudio && (
                        <div className="preview-nopreview">
                            <i className="ti ti-file-description" />
                            <span>No visual preview for this file type.<br />Sherlock will process it during analysis.</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ── Investigation Button ──────────────────────────────── */

function InvestigateButton({ status, stepIndex, onBegin, hasFile }) {
    const step = INVESTIGATION_STEPS[stepIndex] || INVESTIGATION_STEPS[0];
    const pct = Math.round(((stepIndex + 1) / INVESTIGATION_STEPS.length) * 100);

    return (
        <button
            className={[
                "btn-investigate",
                status === "investigating" ? "btn-investigating" : "",
                status === "done" ? "btn-done" : "",
                !hasFile ? "btn-investigate-off" : "",
            ].join(" ")}
            onClick={onBegin}
            disabled={!hasFile || status !== "idle"}
        >
            {status === "idle" && (
                <><i className="ti ti-search" /> Begin Investigation</>
            )}
            {status === "investigating" && (
                <div className="btn-step-wrap">
                    <i className={`ti ${step.icon} spin`} />
                    <div className="btn-step-right">
                        <span className="btn-step-text">{step.text}</span>
                        <div className="btn-progress-bar">
                            <div className="btn-progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                    </div>
                </div>
            )}
            {status === "done" && (
                <><i className="ti ti-checkup-list" /> Case File Ready</>
            )}
        </button>
    );
}

/* ── Sherlock's Findings ───────────────────────────────── */

function SherlockFindings({ results = [] }) {


    return (
        <div className="findings-wrap">
            <div className="findings-title">
                <i className="ti ti-list-search" /> Sherlock's Findings
            </div>
            <div className="findings-grid">
                {FINDINGS.map((f, i) => {
                    const passed = results[i];
                    return (
                        <div
                            key={f.label}
                            className={`finding-item ${passed ? "finding-pass" : "finding-fail"}`}
                            style={{ animationDelay: `${i * 0.07}s` }}
                        >
                            <i className={`ti ${passed ? "ti-circle-check" : "ti-circle-x"} finding-status-icon`} />
                            <i className={`ti ${f.icon} finding-icon`} />
                            <span>{f.label}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ── Helpers ───────────────────────────────────────────── */

function getFileIcon(type) {
    if (type.startsWith("image/")) return { icon: "ti ti-photo", color: "icon-img" };
    if (type === "application/pdf") return { icon: "ti ti-file-type-pdf", color: "icon-pdf" };
    if (type.startsWith("video/")) return { icon: "ti ti-video", color: "icon-vid" };
    if (type.startsWith("audio/")) return { icon: "ti ti-music", color: "icon-aud" };
    return { icon: "ti ti-file-text", color: "icon-def" };
}

function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
}

/* ── Main Component ────────────────────────────────────── */

function SherlockScan({
    user,
    guestMode,
    goToLogin
}) {
    console.log("USER =", user);
    const [file, setFile] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [status, setStatus] = useState("idle");
    const [report, setReport] = useState(null);
    const [stepIndex, setStepIndex] = useState(0);
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const inputRef = useRef(null);
    const timerRef = useRef(null);
    const reportRef = useRef(null);

    const acceptFile = (f) => {
        if (!f) return;

        setFile(f);
        setReport(null);
        setStatus("idle");
        setStepIndex(0);
    };
    const onDrop = (e) => { e.preventDefault(); setDragging(false); acceptFile(e.dataTransfer.files[0]); };
    const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
    const onDragLeave = () => setDragging(false);
    const onBrowse = () => inputRef.current?.click();
    const onChange = (e) => acceptFile(e.target.files[0]);

    const removeFile = () => {
        clearInterval(timerRef.current);

        setFile(null);
        setReport(null);
        setStatus("idle");
        setStepIndex(0);

        if (inputRef.current) inputRef.current.value = "";
    };
    const downloadReport = async () => {

        const blob = await pdf(
            <SherlockPDF
                report={report}
                file={file}
            />
        ).toBlob();

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = `Sherlock_Report_${Date.now()}.pdf`;

        a.click();

        URL.revokeObjectURL(url);
    };
    function InvestigationTimeline({ status, stepIndex }) {

        if (status !== "investigating") return null;

        return (

            <div className="investigation-panel">

                <div className="investigation-header">

                    <i className="ti ti-shield-search" />

                    Sherlock Investigation

                </div>

                <div className="timeline">

                    {INVESTIGATION_STEPS.map((step, index) => {

                        const completed = index < stepIndex;
                        const active = index === stepIndex;

                        return (

                            <div
                                key={step.text}
                                className={`timeline-step
                            ${completed ? "completed" : ""}
                            ${active ? "active" : ""}`}

                            >

                                <div className="timeline-icon">

                                    {completed
                                        ? <i className="ti ti-circle-check" />
                                        : <i className={`ti ${step.icon}`} />
                                    }

                                </div>

                                <div className="timeline-text">

                                    {step.text}

                                </div>

                            </div>

                        );

                    })}

                </div>

            </div>

        );

    }
    const beginInvestigation = async () => {
        if (!file) return;
        setStatus("investigating");
        setReport(null);
        setStepIndex(0);

        let idx = 0;
        timerRef.current = setInterval(async () => {
            idx += 1;
            if (idx < INVESTIGATION_STEPS.length) {
                setStepIndex(idx);
            } else {
                clearInterval(timerRef.current);

                const formData = new FormData();
                formData.append("file", file);
                const url = guestMode
                    ? "http://localhost:8000/scan"
                    : `http://localhost:8000/scan/${user.id}`;
                const res = await fetch(url, {
                    method: "POST",
                    body: formData
                });
                try {


                    const data = await res.json();

                    setReport(data);

                    if (!guestMode) {
                        await loadHistory();
                    }

                    setStatus("done");

                } catch (err) {

                    console.error(err);

                }
            }
        }, 620);
    };

    useEffect(() => () => clearInterval(timerRef.current), []);
    useEffect(() => {
        loadHistory();
    }, []);
    const fileIconData = file ? getFileIcon(file.type) : null;
    const verdictKey =
        report?.verdict
            ? report.verdict.toLowerCase()
            : "";

    const ui =
        verdictKey?.includes("safe")
            ? VERDICT_UI.safe
            : verdictKey?.includes("danger")
                ? VERDICT_UI.danger
                : verdictKey?.includes("high")
                    ? VERDICT_UI.danger
                    : verdictKey?.includes("malicious")
                        ? VERDICT_UI.danger
                        : VERDICT_UI.suspicious;
    const loadHistory = async () => {
        if (guestMode) {
            setHistory([]);
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8000/history/${user.id}`
            );

            const data = await response.json();
            console.log(data);

            setHistory(data);

        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>

            {/* INTRO CARD */}
            <div className="scan-intro-card">
                <div className="scan-intro-left">
                    <div className="scan-intro-icon">
                        <i className="ti ti-search" />
                    </div>
                    <div>
                        <div className="scan-intro-title">Sherlock Scan</div>
                        <div className="scan-intro-sub">Every clue leaves a digital footprint.</div>
                    </div>
                </div>
                <div className="scan-intro-quote">
                    "Upload your digital evidence and I'll examine it for signs of fraud, manipulation, phishing, or cybercrime."
                </div>
            </div>
            <div className="history-toolbar">

                <button
                    className="history-btn"
                    onClick={() => setShowHistory(!showHistory)}
                >
                    <i className="ti ti-folder-open" />
                    Case Archive
                </button>

            </div>

            {/* DROP ZONE */}
            <div
                className={`drop-zone ${dragging ? "drop-zone-active" : ""} ${file ? "drop-zone-filled" : ""}`}
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={!file ? onBrowse : undefined}
            >
                <input
                    ref={inputRef} type="file" className="drop-input" onChange={onChange}
                    accept="image/*,application/pdf,video/*,audio/*,.doc,.docx,.txt"
                />

                {!file ? (
                    <div className="drop-empty">
                        <div className="drop-icon-wrap">
                            <i className="ti ti-cloud-upload drop-cloud" />
                            <div className="drop-ring drop-ring-1" />
                            <div className="drop-ring drop-ring-2" />
                        </div>
                        <div className="drop-title">Drag &amp; Drop Evidence Here</div>
                        <div className="drop-sub">or <span className="drop-link">click to browse</span></div>
                    </div>
                ) : (
                    <div className="evidence-card">
                        <div className={`ev-icon ${fileIconData.color}`}>
                            <i className={fileIconData.icon} />
                        </div>
                        <div className="ev-info">
                            <div className="ev-name">{file.name}</div>
                            <div className="ev-meta">
                                <span><i className="ti ti-weight" /> {formatSize(file.size)}</span>
                                <span className="ev-status">
                                    {status === "idle" && <><i className="ti ti-circle-check" /> Ready for Investigation</>}
                                    {status === "investigating" && <><i className="ti ti-loader-2 spin" /> Analyzing…</>}
                                    {status === "done" && <><i className="ti ti-checkup-list" /> Case File Ready</>}
                                </span>
                            </div>
                        </div>
                        {status === "idle" && (
                            <button className="ev-remove" onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                                <i className="ti ti-x" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* FILE PREVIEW */}
            {file && <FilePreview file={file} />}

            {/* FILE TYPES — only show when no file selected */}
            {!file && (
                <div className="filetypes-row">
                    <div className="filetypes-label">
                        <i className="ti ti-info-circle" /> Supported evidence types
                    </div>
                    <div className="filetypes-list">
                        {FILE_TYPES.map((ft) => (
                            <div className="filetype-chip" key={ft.label}>
                                <i className={ft.icon} />
                                <span>{ft.label}</span>
                                <span className="chip-ext">{ft.ext}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ACTION ROW */}
            <div className="scan-action-row">
                {!file && (
                    <div className="no-file-hint">
                        <i className="ti ti-folder-open" /> No evidence selected yet
                    </div>
                )}
                <InvestigationTimeline

                    status={status}

                    stepIndex={stepIndex}

                />
                <InvestigateButton
                    status={status}
                    stepIndex={stepIndex}
                    onBegin={beginInvestigation}
                    hasFile={!!file}
                />
            </div>
            {showHistory && (

                <div className="history-panel">

                    <div className="history-header">

                        <h3>
                            <i className="ti ti-folder-open" />
                            Case Archive
                        </h3>

                        <button
                            onClick={() => setShowHistory(false)}
                        >
                            <i className="ti ti-x" />
                        </button>

                    </div>

                    {guestMode ? (

                        <div className="guest-lock">

                            <i className="ti ti-lock" />

                            <h3>Case Archive Locked</h3>

                            <p>
                                Create an account to unlock:
                            </p>

                            <div className="guest-features">

                                <div>✔ Save Investigations</div>

                                <div>✔ Access Case Archive</div>

                                <div>✔ Reopen Reports</div>

                                <div>✔ Future Report Downloads</div>

                            </div>

                            <button onClick={goToLogin}>
                                Login to Unlock
                            </button>

                        </div>

                    ) : (

                        <div className="history-list">

                            {history.map((item) => (

                                <div
                                    key={item.id}
                                    className="history-card"
                                    onClick={() => {

                                        console.log(item);

                                        setReport(item);

                                        setShowHistory(false);

                                        setStatus("done");

                                    }}
                                >

                                    <div className="history-title">
                                        {item.label}
                                    </div>

                                    <div className="history-summary">
                                        {item.summary}
                                    </div>

                                    <div className="history-footer">

                                        <span className="history-risk">
                                            {item.risk}% Risk
                                        </span>

                                        <span className={`history-verdict ${item.verdict.toLowerCase()}`}>
                                            {item.verdict}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            )}
            {/* VERDICT */}
            {report && ui && (
                <div className={`verdict-card ${ui.cls}`}>

                    {/* Header */}
                    <div className="verdict-top">
                        <div className="verdict-header-left">
                            <div className="verdict-icon-wrap">
                                <i className={ui.icon} />
                            </div>

                            <div>
                                <div className="verdict-label">
                                    {report.verdict}
                                </div>

                                <div className="verdict-sub">
                                    {report.label}
                                </div>
                            </div>
                        </div>

                        <RiskChart

                            data={report}
                            color={
                                ui.cls === "verdict-safe"
                                    ? "#10b981"
                                    : ui.cls === "verdict-warn"
                                        ? "#f59e0b"
                                        : "#ef4444"
                            }
                        />
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            left: "-9999px",
                            top: 0
                        }}
                    >



                    </div>

                    {/* Sherlock Quote */}
                    <div className="verdict-wit">
                        <i className="ti ti-quote" />
                        {report.quote}
                    </div>
                    <div className="verdict-summary">
                        <div className="summary-title">
                            <i className="ti ti-brain" />
                            Sherlock's Conclusion
                        </div>

                        <p>{report.summary}</p>
                    </div>
                    {/* Case Details */}
                    <div className="verdict-body">

                        <div className="verdict-row">
                            <span className="verdict-key">
                                <i className="ti ti-file" />
                                {" "}Case Evidence
                            </span>

                            <span className="verdict-val">
                                {file?.name}
                            </span>
                        </div>

                        <div className="verdict-row">
                            <span className="verdict-key">
                                <i className="ti ti-clock" />
                                {" "}Time Examined
                            </span>

                            <span className="verdict-val">
                                {new Date().toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </span>
                        </div>

                        <div className="verdict-row">
                            <span className="verdict-key">
                                <i className="ti ti-info-circle" />
                                {" "}Case Status
                            </span>

                            <span className="verdict-val verdict-status-text">
                                {report.verdict}
                            </span>
                        </div>

                    </div>

                    {/* Sherlock Findings */}
                    <SherlockFindings
                        results={report.findingsResult}
                    />

                    {/* Scan Again */}
                    <div className="verdict-actions">

                        <PDFDownloadLink
                            document={
                                <SherlockPDF
                                    report={report}
                                    file={file}
                                />
                            }
                            fileName={`Sherlock_Report_${Date.now()}.pdf`}
                            style={{ textDecoration: "none" }}
                        >
                            {({ loading }) => (
                                <button
                                    className="btn-primary download-btn"
                                    disabled={loading}
                                >
                                    <i className="ti ti-download" />

                                    {loading
                                        ? " Preparing Report..."
                                        : " Download Investigation Report"}
                                </button>
                            )}
                        </PDFDownloadLink>

                        <button
                            className="btn-ghost btn-scan-again"
                            onClick={removeFile}
                        >
                            <i className="ti ti-rotate-clockwise" />
                            Open New Case
                        </button>

                    </div>
                </div>
            )}
        </>
    );
}

export default SherlockScan;