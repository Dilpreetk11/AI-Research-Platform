"use client";


import { useState } from "react";
import { ChatInterface, FileUpload, AnalysisView, FileCard } from "@/components/AppComponents";
import { CheckCircle, AlertCircle } from "lucide-react";
import { deleteFile } from "@/lib/api";

export default function ResearchPage() {
    const [activeTab, setActiveTab] = useState<'chat' | 'analysis'>('chat');
    const [uploadedFile, setUploadedFile] = useState<string | null>(null);
    const [analysisData, setAnalysisData] = useState<any>(null); // Lifted state

    const handleDelete = async () => {
        if (uploadedFile) {
            if (confirm(`Are you sure you want to delete ${uploadedFile}?`)) {
                try {
                    await deleteFile(uploadedFile);
                    setUploadedFile(null);
                    setAnalysisData(null);
                } catch (error) {
                    alert("Failed to delete file");
                }
            }
        }
    };

    // Callback to set analysis data from AnalysisView
    const handleAnalysisLoaded = (data: any) => {
        setAnalysisData(data);
    };

    return (
        <div className="space-y-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Research Workspace</h1>
                {/* ... */}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* ... sidebar ... */}
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border dark:border-slate-700">
                        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Data Source</h2>
                        <FileUpload onUploadSuccess={(file) => { setUploadedFile(file); setAnalysisData(null); }} />

                        {uploadedFile && (
                            <FileCard filename={uploadedFile} onDelete={handleDelete} />
                        )}
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border dark:border-slate-700">
                        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Mode</h2>
                        <div className="space-y-2">
                            <button
                                onClick={() => setActiveTab('chat')}
                                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'chat' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium' : 'hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300'}`}
                            >
                                💬 AI Chat (RAG)
                            </button>
                            <button
                                onClick={() => setActiveTab('analysis')}
                                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeTab === 'analysis' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium' : 'hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300'}`}
                            >
                                📊 Data Analysis
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="md:col-span-2">
                    {activeTab === 'chat' ? (
                        <ChatInterface analysisData={analysisData} />
                    ) : (
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border dark:border-slate-700 p-6 min-h-[600px] relative text-gray-900 dark:text-gray-100">
                            <h2 className="text-2xl font-bold mb-6">Data Analysis</h2>
                            {uploadedFile ? (
                                <>
                                    <AnalysisView filename={uploadedFile} onLoaded={handleAnalysisLoaded} />
                                    <button
                                        onClick={() => setActiveTab('chat')}
                                        className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all flex items-center space-x-2 z-50 animate-bounce"
                                    >
                                        <span>💬 Chat about this data</span>
                                    </button>
                                </>
                            ) : (
                                <div className="text-center py-20 text-gray-500">
                                    <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                    <p>Please upload a CSV or Excel file to analyze.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
