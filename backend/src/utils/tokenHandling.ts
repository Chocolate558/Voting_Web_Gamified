import jwt from "jsonwebtoken";
import config from "../config/config";

interface payloadProps {
  user_id: string;
  from_ceit: boolean
}

async function generateAccessToken(payload: payloadProps) {
  const accessToken = await jwt.sign(
    payload,
    config.token.!accessTokenSecret,
    { expireIn: config.token.accessTtlSeconds, algorithm: "HS256" };
  )
}

export { generateAccessToken };