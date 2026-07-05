const blockedTerms = [
    'guaranteed cure',
    'cure depression',
    'instant therapy replacement',
    'crisis discount',
    'suicide promotion'
];
export function moderateText(input) {
    const text = input.toLowerCase();
    const matched = blockedTerms.filter(term => text.includes(term));
    return {
        approved: matched.length === 0,
        matchedTerms: matched,
        reason: matched.length ? 'Potential prohibited health, crisis, or misleading commercial claim.' : null
    };
}
