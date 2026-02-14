"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
// Simplified Select using native select for stability without shadcn complexity
// In a real shadcn setup this would use @radix-ui/react-select

export const Select = ({ children, value, onValueChange, ...props }: any) => {
    return (
        <div className="relative" {...props}>
            {/* This is a wrapper to provide context if needed, but for native select we just need the select element */}
            {React.Children.map(children, child => {
                if (React.isValidElement(child) && child.type === SelectTrigger) {
                    return React.cloneElement(child, { value, onValueChange } as any);
                }
                if (React.isValidElement(child) && child.type === SelectContent) {
                    return React.cloneElement(child, { value, onValueChange } as any);
                }
                return child;
            })}
        </div>
    )
}

export const SelectTrigger = ({ className, children, ...props }: any) => {
    // This is just a visual placeholder in this simplified version if we were fully custom.
    // However, to make it work with the existing page code which expects composed components:
    // We will cheat and use a native select that covers the trigger area, or just render the children.
    // The SettingsPage usage: 
    // <Select value={...} onValueChange={...}>
    //   <SelectTrigger><SelectValue /></SelectTrigger>
    //   <SelectContent><SelectItem.../></SelectContent>
    // </Select>

    // To make this work easily without 5 files of Radix glue:
    // We'll create a context-based SimpleSelect.
    return <div className={cn("flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props}>{children}</div>
}

export const SelectValue = ({ placeholder, ...props }: any) => {
    return <span {...props}>{placeholder}</span>
}

export const SelectContent = ({ children, ...props }: any) => {
    // In a real implementation this pops over. Here we might just render it inline or hide it?
    // Actually, implementing a full custom Select is hard. 
    // Let's implement a NativeSelect wrapper that LOOKS like the usage but renders a <select>.
    // BUT the usage in SettingsPage is composable.
    // <Select><SelectTrigger/><SelectContent/></Select>
    // Changing the usage in SettingsPage to use a native <select> might be easier than mocking Shadcn Select.
    return <div className="absolute top-full z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80" {...props}>{children}</div>
}

export const SelectItem = ({ children, ...props }: any) => {
    return <div className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50" {...props}>{children}</div>
}

// RE-STRATEGY:
// The SettingsPage code uses Shadcn/Radix structure.
// Implementing that structure from scratch is error-prone.
// I will REPLACE the usage in SettingsPage with a simple Native Select, and delete this file.
// Or I can just make a really simple `NativeSelect` component and use that.
// Let's NOT write this file. I will update SettingsPage to use standard HTML <select>.
