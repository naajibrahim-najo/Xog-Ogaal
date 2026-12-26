import { collectionHandler } from "../server/database.mjs";
export default function handler(req, res) {
  return collectionHandler(req, res, "meter-readings");
}
