/** Health check handler: reports whether the API process and the database are OK. */ 
import { Request, Response, NextFunction } from "express";
import { pool } from "../config/database";

export async function getHealth(_req: Request, res: Response, next: NextFunction) {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({
      success: true,
      data: { api: "ok", database: "ok" },
      message: "ROYAL STRIKE-X API is healthy"
    });
  } catch (error) {
    next(error);
  }
}
