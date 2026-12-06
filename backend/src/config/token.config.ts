export interface tokenProps {
  accessTokenSecret: string;
  accessTtlSeconds: string;
  refreshTTlSeconds: string;
}

const token: tokenProps = { 
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET ?? '',
  accessTtlSeconds: process.env.ACCESS_TTL_SECONDS ?? '',
  refreshTTlSeconds: process.env.REFRESH_TTL_SECONDS ?? '',
};

export default token;