export function getParamValue(value) {
    if (Array.isArray(value))
        return value[0];
    if (typeof value === 'string')
        return value;
    throw new Error('Missing route parameter');
}
export function getUserId(value) {
    if (Array.isArray(value))
        return value[0];
    if (typeof value === 'string')
        return value;
    throw new Error('Invalid user identifier');
}
