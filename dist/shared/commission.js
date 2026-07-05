export const commissionRates = {
    physical_goods: '0.08',
    digital_products: '0.12',
    courses: '0.15',
    live_sessions: '0.10',
    community_room_passes: '0.075',
    calendar_events: '0.075'
};
export function calculateCommission(category, grossAmountCents) {
    const rate = Number(commissionRates[category]);
    const commissionCents = Math.round(grossAmountCents * rate);
    return {
        commissionRate: rate.toFixed(3),
        commissionCents,
        vendorNetCents: grossAmountCents - commissionCents
    };
}
