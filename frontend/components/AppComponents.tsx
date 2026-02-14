"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Upload, FileText, Loader2, BarChart2, Trash2, CheckCircle } from 'lucide-react';
import { chatWithAgentStream, uploadFile, analyzeFile, deleteFile } from '@/lib/api';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cn } from "@/lib/utils"

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export const ChatInterface = ({ analysisData }: { analysisData?: any }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const hasInitialized = useRef(false);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // Inject analysis data if available and not yet done
    useEffect(() => {
        if (analysisData && !hasInitialized.current) {
            const contextMsg = "I have analyzed the data. Here is the summary:\n" +
                "Rows: " + analysisData.rows + "\n" +
                "Columns: " + analysisData.columns.join(", ") + "\n" +
                "Description: " + JSON.stringify(analysisData.description);

            // We don't show this big JSON to user, or maybe we do?
            // Better: Add a system message equivalent or just a helpful assistant starter.
            setMessages(prev => [
                ...prev,
                { role: 'assistant', content: `I'm ready to discuss the analysis of ${analysisData.filename || 'your file'}. I have the statistical summary loaded.` }
            ]);
            // We need to actually send this context to the backend for the next prompt.
            // Since our backend doesn't support stateful sessions fully yet (stateless /chat), we must append it to the *next* user message or handle it via a "hidden" context mechanism.
            // For MVP: We will append it to the first user question if analysisData exists.
            hasInitialized.current = true;
        }
    }, [analysisData]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);

        // Context injection logic
        let messageToSend = input;
        if (analysisData && messages.length <= 1) { // Only inject for the first couple of turns to save tokens
            messageToSend = `[Context: The user is asking about a file analysis. Summary: ${JSON.stringify(analysisData)}]\n\nUser Question: ${input}`;
        }

        const currentInput = messageToSend; // Use the augmented input

        setInput('');
        setLoading(true);

        try {
            // Create a placeholder for the assistant message
            setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

            await chatWithAgentStream(currentInput, true, (chunk) => {
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastIndex = newMessages.length - 1;
                    const lastMessage = { ...newMessages[lastIndex] };

                    if (lastMessage.role === 'assistant') {
                        lastMessage.content += chunk;
                        newMessages[lastIndex] = lastMessage;
                    }
                    return newMessages;
                });
            });
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Error communicating with the agent." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] border rounded-lg bg-white dark:bg-slate-900 dark:border-slate-700 shadow-sm">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && !analysisData && (
                    <div className="text-center text-gray-400 mt-20">
                        <p>Ask a question to start chatting...</p>
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <div key={idx} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                        <div className={cn("max-w-[80%] p-3 rounded-lg",
                            msg.role === 'user' ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800 dark:bg-slate-800 dark:text-gray-200")}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-slate-800 p-3 rounded-lg flex items-center text-gray-800 dark:text-gray-200">
                            <Loader2 className="animate-spin h-4 w-4 mr-2" />
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>
            <div className="p-4 border-t dark:border-slate-700 flex space-x-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={analysisData ? "Ask about the analysis..." : "Ask a research question..."}
                    className="flex-1 border dark:border-slate-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white"
                />
                <button
                    onClick={handleSend}
                    disabled={loading}
                    className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    <Send className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

export const FileUpload = ({ onUploadSuccess }: { onUploadSuccess: (filename: string) => void }) => {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploading(true);
            try {
                const file = e.target.files[0];
                const res = await uploadFile(file);
                if (res.filename) {
                    onUploadSuccess(res.filename);
                }
            } catch (error) {
                console.error("Upload failed", error);
                alert("Upload failed");
            } finally {
                setUploading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="border border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.txt,.csv,.xlsx"
            />
            <div className="flex flex-col items-center justify-center space-y-2">
                {uploading ? (
                    <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
                ) : (
                    <Upload className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                )}
                <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                    {uploading ? "Uploading..." : "Click to upload research documents (PDF, CSV)"}
                </p>
            </div>
        </div>
    );
};

export const AnalysisView = ({ filename, onLoaded }: { filename: string, onLoaded?: (data: any) => void }) => {
    const [analysis, setAnalysis] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (filename) {
            analyzeFile(filename).then(data => {
                setAnalysis(data.summary);
                setLoading(false);
                if (onLoaded) onLoaded(data.summary); // Use optional chaining or check existence
            }).catch(err => {
                console.error(err);
                setLoading(false);
            });
        }
    }, [filename]);

    if (loading) return <div className="p-4 flex items-center justify-center text-gray-500 dark:text-gray-400"><Loader2 className="animate-spin mr-2" /> Analyzing data...</div>;
    if (!analysis || analysis.error) return <div className="p-4 text-red-500">Could not analyze file.</div>;

    return (
        <div className="bg-white dark:bg-slate-900 border dark:border-slate-700 p-4 rounded-lg shadow mt-4 text-gray-900 dark:text-gray-100">
            <h3 className="text-lg font-bold flex items-center mb-4"><BarChart2 className="mr-2" /> Data Analysis: {filename}</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="border dark:border-slate-700 p-3 rounded">
                    <p className="font-semibold text-gray-500 dark:text-gray-400">Rows</p>
                    <p className="text-2xl">{analysis.rows}</p>
                </div>
                <div className="border dark:border-slate-700 p-3 rounded">
                    <p className="font-semibold text-gray-500 dark:text-gray-400">Columns</p>
                    <p className="text-sm truncate">{analysis.columns.join(", ")}</p>
                </div>
            </div>

            <div className="mt-4">
                <h4 className="font-semibold mb-2">Column Types</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                    {Object.entries(analysis.dtypes).map(([col, type]: any) => (
                        <div key={col} className="bg-gray-50 dark:bg-slate-800 p-2 rounded border dark:border-slate-700">
                            <span className="font-medium">{col}:</span> {type}
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-4">
                <h4 className="font-semibold mb-2">Missing Values</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                    {Object.entries(analysis.missing_values).map(([col, count]: any) => (
                        count > 0 && (
                            <div key={col} className="bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-100 dark:border-red-900/30 text-red-700 dark:text-red-400">
                                <span className="font-medium">{col}:</span> {count} missing
                            </div>
                        )
                    ))}
                    {Object.values(analysis.missing_values).every((v) => v === 0) && <p className="text-green-600 dark:text-green-400">No missing values found.</p>}
                </div>
            </div>
        </div>
    );
};

export const FileCard = ({ filename, onDelete }: { filename: string, onDelete: () => void }) => {
    return (
        <div className="mt-4 p-3 bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-lg shadow-sm flex items-center justify-between group hover:border-red-200 dark:hover:border-red-900 transition-colors text-gray-900 dark:text-gray-100">
            <div className="flex items-center text-sm truncate">
                <FileText className="h-4 w-4 mr-2 text-blue-500" />
                <span className="truncate max-w-[180px]" title={filename}>{filename}</span>
            </div>
            <button
                onClick={onDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-all"
                title="Delete file"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    );
};
