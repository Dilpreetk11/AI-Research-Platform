# MCP Tools Architecture

This directory contains Model Context Protocol (MCP) servers that can be used by the agent.

## Structure

```
mcp_tools/
├─ template.py       # Template for creating new MCP tools
├─ file_system/      # Example: File System MCP
├─ web_search/       # Example: Web Search MCP
└─ README.md
```

## Creating a New Tool

1. Copy `template.py` to a new file (e.g., `my_tool.py`).
2. Implement your tool logic using the MCP SDK.
3. Expose the tool via StdioServerTransport or SSEServerTransport.

## Integration

The main agent can utilize these tools by connecting to them via the configured transport method.
