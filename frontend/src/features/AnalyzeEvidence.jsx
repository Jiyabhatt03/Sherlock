import { useState } from "react";
import "./AnalyzeEvidence.css";

const TIPS = [
    {
        text: "Scammers often create urgency — phrases like 'Act now' or 'Limited time' are designed to stop you from thinking clearly.",
        tag: "Red flag: Artificial urgency",
    },
    {
        text: "Legitimate banks never ask for OTP, passwords, or CVV over messages or calls.",
        tag: "Bank scam awareness",
    },
    {
        text: "Check sender email domains carefully. Lookalike letters are a common phishing trick.",
        tag: "Phishing detection",
    },
    {
        text: "If a job offer sounds too good to be true, verify it before sharing personal information.",
        tag: "Job scam watch",
    },
    {
        text: "Avoid clicking suspicious links. Visit official websites directly.",
        tag: "Safe browsing habit",
    },
];


export default function AnalyzeEvidence() {

    const [inputText, setInputText] = useState("");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);


    const tip = TIPS[Math.floor(Math.random() * TIPS.length)];


    // API CALL
    const handleAnalyze = async () => {

        if (!inputText.trim()) return;

        setLoading(true);
        setResult("");

        try {

            const response = await fetch(
                "http://localhost:8000/analyze",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        text: inputText,
                    }),
                }
            );


            const data = await response.json();
            console.log("Backend Response:", data);


            setResult(
                data.analysis || "No analysis returned."
            );


        } catch {

            setResult(
                "Analysis failed. Make sure your backend is running."
            );

        } finally {

            setLoading(false);

        }

    };


    const clearAll = () => {

        setInputText("");
        setResult("");

    };


    const copyResult = () => {

        navigator.clipboard.writeText(result);

        setCopied(true);


        setTimeout(() => {

            setCopied(false);

        }, 2000);

    };


    return (
        <>

            {/* INFO CARDS */}
            <div className="info-row">


                <div className="info-card">

                    <div className="info-card-title">

                        <i className="ti ti-info-circle"></i>

                        How To Use

                    </div>


                    {[
                        "Paste suspicious messages, emails, URLs or complaints.",
                        "Click Analyze Threat and wait for Sherlock's report.",
                        "Review the risk level, red flags and recommended action.",
                    ].map((step, index) => (

                        <div className="step" key={index}>

                            <div className="step-num">
                                {index + 1}
                            </div>

                            <div className="step-txt">
                                {step}
                            </div>

                        </div>

                    ))}

                </div>


                <div className="info-card">

                    <div className="info-card-title">

                        <i className="ti ti-bulb"></i>

                        Tip Of The Day

                    </div>


                    <div className="tip-body">

                        {tip.text}

                    </div>


                    <div className="tip-tag">

                        <i className="ti ti-tag"></i>

                        {tip.tag}

                    </div>


                </div>

            </div>



            {/* ANALYZER */}
            <div className="analyzer-card">


                <div className="az-label">

                    <div className="pulse-dot"></div>

                    Submit Evidence

                </div>


                <textarea

                    className="az-textarea"

                    value={inputText}

                    onChange={(e) =>
                        setInputText(e.target.value)
                    }

                    placeholder={`Paste suspicious message, email, URL or complaint...

Sherlock will analyze intent, threat level and possible scams.`}

                />


                <div className="btn-row">


                    <button
                        className="btn-primary"
                        onClick={handleAnalyze}
                        disabled={loading}
                    >

                        <i className="ti ti-search"></i>

                        {loading
                            ? "Analyzing..."
                            : "Analyze Threat"}

                    </button>


                    <button
                        className="btn-ghost"
                        onClick={clearAll}
                    >

                        <i className="ti ti-trash"></i>

                        Clear

                    </button>


                </div>


                {/* LOADING */}
                {loading && (

                    <div className="skeleton-wrap">

                        {[72, 90, 58, 80].map((width, index) => (

                            <div
                                key={index}
                                className="skeleton"
                                style={{
                                    width: `${width}%`,
                                }}
                            />

                        ))}

                    </div>

                )}

            </div>



            {/* RESULT */}

            {result && (

                <div className="result-card">


                    <div className="result-header">


                        <div className="result-title">

                            <i className="ti ti-file-search"></i>

                            Investigation Report

                        </div>


                        <button
                            className="btn-ghost btn-sm"
                            onClick={copyResult}
                        >

                            <i className="ti ti-copy"></i>

                            {copied
                                ? "Copied!"
                                : "Copy"}

                        </button>


                    </div>


                    <div className="result-body">

                        {result}

                    </div>


                </div>

            )}


        </>
    );

}