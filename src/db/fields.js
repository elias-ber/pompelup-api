const USER_FIELDS = `
    id, username, mail, created_at, updated_at
`;

const PUBLIC_USER_FIELDS = `
    id, username, created_at, updated_at
`;

const REVIEW_FIELDS = `
    id, user_id, station_id, comment, rating, created_at, updated_at
`;

module.exports = {
    USER_FIELDS,
    PUBLIC_USER_FIELDS,
    REVIEW_FIELDS
};
