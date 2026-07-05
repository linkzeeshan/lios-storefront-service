export function getParamValue(value: string | string[] | undefined): string {
    if (Array.isArray(value)) return value[0];
    if (typeof value === 'string') return value;
    throw new Error('Missing route parameter');
}

export function getUserId(value: string | string[] | undefined): string {
    if (Array.isArray(value)) return value[0];
    if (typeof value === 'string') return value;
    throw new Error('Invalid user identifier');
}
