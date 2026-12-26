import type { Request, Response } from "express";
import { Type } from "@prisma/client";
import { prisma } from "../lib/prisma";

const PRODUCT_TYPES = Object.values(Type) as string[];

function isProductType(value: unknown): value is Type {
  return typeof value === "string" && PRODUCT_TYPES.includes(value);
}

function parseId(value: unknown): number | null {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function listProducts(req: Request, res: Response) {
  const { type } = req.query;
  const where: { type?: Type } = {};

  if (type !== undefined) {
    if (!isProductType(type)) {
      return res
        .status(400)
        .json({ error: `Invalid type. Allowed: ${PRODUCT_TYPES.join(", ")}` });
    }
    where.type = type;
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  res.json(products);
}

export async function getProduct(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(product);
}

export async function createProduct(req: Request, res: Response) {
  const { name, description, type } = req.body ?? {};

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "name is required" });
  }
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    return res
      .status(400)
      .json({ error: "description must be a string or null" });
  }
  if (!isProductType(type)) {
    return res.status(400).json({
      error: `type is required and must be one of: ${PRODUCT_TYPES.join(", ")}`,
    });
  }

  const product = await prisma.product.create({
    data: { name: name.trim(), description, type },
  });
  res.status(201).json(product);
}

export async function updateProduct(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  const { name, description, type } = req.body ?? {};
  const data: { name?: string; description?: string | null; type?: Type } = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "name must be a non-empty string" });
    }
    data.name = name.trim();
  }
  if (description !== undefined) {
    if (description !== null && typeof description !== "string") {
      return res
        .status(400)
        .json({ error: "description must be a string or null" });
    }
    data.description = description;
  }
  if (type !== undefined) {
    if (!isProductType(type)) {
      return res.status(400).json({
        error: `Invalid type. Allowed: ${PRODUCT_TYPES.join(", ")}`,
      });
    }
    data.type = type;
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ error: "Product not found" });
  }

  const product = await prisma.product.update({ where: { id }, data });
  res.json(product);
}

export async function deleteProduct(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid product id" });
  }

  const { count } = await prisma.product.deleteMany({ where: { id } });
  if (count === 0) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.status(204).send();
}
