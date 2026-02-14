"use client";

import { useEffect, useState } from "react";
import { getHistory, deleteHistoryItem as apiDeleteHistory } from "@/lib/api"; // Assuming I should add delete too, but let's just stick to getHistory for now
import api from "@/lib/api";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, MessageSquare, FileText } from "lucide-react";
import { toast } from "react-hot-toast";

interface HistoryItem {
    id: number;
    title: string;
    type: "chat" | "analysis";
    content: any;
    created_at: string;
}

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const data = await getHistory(); // Use the helper function
            setHistory(data);
        } catch (error) {
            console.error("Failed to fetch history:", error);
            toast.error("Failed to load history");
        } finally {
            setLoading(false);
        }
    };

    const deleteHistoryItem = async (id: number) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            await apiDeleteHistory(id);
            setHistory(history.filter((item) => item.id !== id));
            toast.success("Item deleted");
        } catch (error) {
            toast.error("Failed to delete item");
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading history...</div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">History</h1>

            {history.length === 0 ? (
                <div className="text-center text-gray-500 py-10">
                    No history found. Start a new research session!
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {history.map((item) => (
                        <Card key={item.id} className="relative transition-all hover:shadow-md">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center space-x-2">
                                        {item.type === 'chat' ? (
                                            <MessageSquare className="h-4 w-4 text-blue-500" />
                                        ) : (
                                            <FileText className="h-4 w-4 text-green-500" />
                                        )}
                                        <CardTitle className="text-lg line-clamp-1" title={item.title}>
                                            {item.title}
                                        </CardTitle>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-gray-500 hover:text-red-500"
                                        onClick={() => deleteHistoryItem(item.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                                <CardDescription>
                                    {format(new Date(item.created_at), "PPP p")}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500 line-clamp-3">
                                    {typeof item.content === 'string'
                                        ? item.content
                                        : JSON.stringify(item.content).substring(0, 100)}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
