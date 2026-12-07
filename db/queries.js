import { prisma } from "../lib/prisma.js";

// ========= CREATE =========

async function createUser({ username, hashedPassword }) {
  return prisma.user.create({
    data: { username, password: hashedPassword },
  });
}
async function createFiles({ items, userId }) {
  return prisma.file.createMany({
    data: items.map(({ file, storage_key }) => ({
      name: file.originalname,
      storage_key,
      type: file.mimetype,
      size: file.size,
      uploaderId: userId,
    })),
  });
}

// ========= READ =========

async function getUser(username) {
  return prisma.user.findUnique({ where: { username } });
}
async function getUserById(id) {
  return prisma.user.findUnique({ where: { id } });
}
async function isUsernameTaken(username) {
  if (await getUser(username)) return true;
  return false;
}
async function getUserFiles(userId) {
  // returns a promise that resolves to an array of File objects
  return prisma.file.findMany({ where: { uploaderId: userId } });
}

// ========= UPDATE =========

// ========= DELETE =========

export default {
  createUser,
  createFiles,
  getUser,
  getUserById,
  isUsernameTaken,
  getUserFiles,
};
