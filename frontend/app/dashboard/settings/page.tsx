"use client";

import { useState, useEffect } from "react";
import { getSettings, updateSettings } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import { toast } from "react-hot-toast";

import { useTheme } from "next-themes";

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [settings, setSettings] = useState({
        theme: "light",
        notifications: true,
        model_preference: "llama3"
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const data = await getSettings();
            setSettings(data);
            if (data.theme) {
                setTheme(data.theme);
            }
        } catch (error) {
            console.error("Failed to load settings", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateSettings(settings);
            toast.success("Settings saved successfully!");
        } catch (error) {
            console.error("Failed to save settings", error);
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div>Loading settings...</div>;

    return (
        <div className="space-y-6 max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-gray-500">Manage user preferences and model configurations.</p>

            <div className="bg-white p-6 rounded-lg border shadow-sm space-y-6">
                <div>
                    <h3 className="text-lg font-medium">Appearance</h3>
                    <div className="mt-4 flex items-center justify-between">
                        <span>Theme</span>
                        <select
                            className="flex h-10 w-[180px] items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={theme}
                            onChange={(e) => {
                                const newTheme = e.target.value;
                                setTheme(newTheme);
                                setSettings({ ...settings, theme: newTheme });
                            }}
                        >
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                            <option value="system">System</option>
                        </select>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h3 className="text-lg font-medium">Notifications</h3>
                    <div className="mt-4 flex items-center justify-between">
                        <span>Enable email notifications</span>
                        <Switch
                            checked={settings.notifications}
                            onCheckedChange={(checked: boolean) => setSettings({ ...settings, notifications: checked })}
                        />
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h3 className="text-lg font-medium">AI Model</h3>
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Model</label>
                        <Input
                            value={settings.model_preference}
                            onChange={(e) => setSettings({ ...settings, model_preference: e.target.value })}
                            placeholder="e.g. llama3, mistral"
                        />
                        <p className="text-xs text-gray-500 mt-1">Specify which Ollama model to use by default.</p>
                    </div>
                </div>

                <div className="pt-6">
                    <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
                        {saving ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
