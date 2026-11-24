export declare const toolsDefinition: ({
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            filePath: {
                type: string;
                description: string;
            };
            content?: undefined;
            command?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            filePath: {
                type: string;
                description: string;
            };
            content: {
                type: string;
                description: string;
            };
            command?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            filePath?: undefined;
            content?: undefined;
            command: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
})[];
export declare function executeTool(name: string, args: any, workspaceDir: string): Promise<string>;
