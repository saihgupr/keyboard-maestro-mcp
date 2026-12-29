import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const MAX_BUFFER = 1024 * 1024 * 50;

/**
 * Escape a value for safe insertion inside an AppleScript string literal.
 * Backslashes must be escaped before quotes.
 */
export function escapeAppleScriptString(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Run an AppleScript without a shell, so the script text is never parsed by sh
 */
async function execAppleScript(script: string): Promise<string> {
    try {
        const { stdout, stderr } = await execFileAsync('osascript', ['-e', script], { maxBuffer: MAX_BUFFER });
        if (stderr) {
            console.error('AppleScript stderr:', stderr);
        }
        return stdout.trim();
    } catch (error: any) {
        throw new Error(`AppleScript error: ${error.message}`);
    }
}

/**
 * Execute an AppleScript and return the result
 */
export async function runAppleScript(script: string): Promise<string> {
    return execAppleScript(script);
}

/**
 * Execute a multi-line AppleScript
 */
export async function runAppleScriptFile(script: string): Promise<string> {
    return execAppleScript(script);
}

/**
 * Parse XML plist to extract macro information
 */
export function parseMacrosFromXml(xmlHex: string): any[] {
    try {
        // The getmacros command returns hex-encoded XML
        const xml = Buffer.from(xmlHex.replace(/[^0-9A-Fa-f]/g, ''), 'hex').toString('utf8');

        // Simple extraction of macro names and UIDs using regex
        const macros: any[] = [];
        const macroRegex = /<key>name<\/key>\s*<string>([^<]+)<\/string>[\s\S]*?<key>uid<\/key>\s*<string>([^<]+)<\/string>/gi;

        let match;
        while ((match = macroRegex.exec(xml)) !== null) {
            macros.push({
                name: match[1],
                uid: match[2]
            });
        }

        return macros;
    } catch (error) {
        console.error('Error parsing XML:', error);
        return [];
    }
}
