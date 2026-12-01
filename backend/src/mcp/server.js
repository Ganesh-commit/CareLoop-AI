import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { openAIToolDefinitions, executeTool } from '../ai/tools.js';
import { DEMO_ORG_ID } from '../data/demoDataStore.js';
/**
 * CareLoop AI - Model Context Protocol (MCP) Server
 * Exposes CareLoop tools over MCP stdio protocol for external agentic assistants,
 * Alexa+ integration pipelines, and Anthropic/Claude MCP clients.
 */
async function runMCPServer() {
    const server = new Server({
        name: 'careloop-ai-mcp-server',
        version: '1.0.0',
    }, {
        capabilities: {
            tools: {},
        },
    });
    // Expose tools list
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        return {
            tools: openAIToolDefinitions.map((t) => ({
                name: t.function.name,
                description: t.function.description,
                inputSchema: t.function.parameters,
            })),
        };
    });
    // Handle tool execution requests
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        // Use default demo context for MCP requests unless organization header is piped
        const context = {
            organizationId: DEMO_ORG_ID,
            userId: 'usr-coord-01',
            userName: 'Marcus Chen (MCP Client)',
            userRole: 'coordinator',
        };
        try {
            const { result, proposal } = await executeTool(name, args || {}, context);
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(proposal ? { result, proposal } : result, null, 2),
                    },
                ],
            };
        }
        catch (error) {
            return {
                isError: true,
                content: [
                    {
                        type: 'text',
                        text: `Error executing ${name}: ${error.message}`,
                    },
                ],
            };
        }
    });
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('CareLoop AI MCP Server running on stdio');
}
if (process.argv[1]?.includes('server.ts') || process.argv[1]?.includes('server.js')) {
    runMCPServer().catch((err) => {
        console.error('Failed to start MCP server:', err);
        process.exit(1);
    });
}
