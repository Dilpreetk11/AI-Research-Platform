from mcp.server import Server
from mcp.types import Tool, TextContent
import asyncio

# Initialize Server
app = Server("example-tool")

@app.list_tools()
async def list_tools() -> list[Tool]:
    return [
        Tool(
            name="example_function",
            description="An example tool that does something",
            inputSchema={
                "type": "object",
                "properties": {
                    "arg1": {"type": "string", "description": "Argument 1"},
                },
                "required": ["arg1"],
            },
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    if name == "example_function":
        arg1 = arguments.get("arg1")
        # Perform action
        result = f"Executed example_function with {arg1}"
        return [TextContent(type="text", text=result)]
    
    raise ValueError(f"Unknown tool: {name}")

async def main():
    # Run server using stdio transport
    from mcp.server.stdio import StdioServerTransport
    async with StdioServerTransport() as transport:
        await app.run(transport)

if __name__ == "__main__":
    asyncio.run(main())
