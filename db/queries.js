import { prisma } from "../lib/prisma.js";

// ========= CREATE =========

async function createUser({ username, hashedPassword }) {
  return prisma.user.create({
    data: { username, password: hashedPassword },
  });
}
async function createFiles({ items, userId, folderId = null }) {
  return prisma.file.createMany({
    data: items.map(({ file, storageKey }) => ({
      name: file.originalname,
      storageKey,
      type: file.mimetype,
      size: file.size,
      uploaderId: userId,
      folderId,
    })),
  });
}
async function createFolder({ name, userId, parentId = null }) {
  return prisma.folder.create({
    data: {
      name,
      uploaderId: userId,
      parentId,
    },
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
async function getUserFolderContents({ userId, folderId }) {
  // pulls Folders and Files in the current folder
  // wrapping in a promise allows work in parallel
  const [folders, files] = await Promise.all([
    prisma.folder.findMany({
      where: { uploaderId: userId, parentId: folderId },
      orderBy: { name: "asc" },
    }),
    prisma.file.findMany({
      where: { uploaderId: userId, folderId },
      orderBy: { name: "asc" },
    }),
  ]);
  return { folders, files };
}
async function getUserFolder({ folderId, userId }) {
  return prisma.folder.findFirst({
    where: { id: folderId, uploaderId: userId },
  });
}
async function getFile({ id, userId }) {
  return prisma.file.findFirst({
    where: { id, uploaderId: userId },
  });
}

// ========= UPDATE =========

async function renameFile({ id, uploaderId, newName }) {
  return prisma.file.update({
    where: { id, uploaderId },
    data: { name: newName },
  });
}

// ========= DELETE =========

export default {
  createUser,
  createFiles,
  createFolder,
  getUser,
  getUserById,
  isUsernameTaken,
  getUserFiles,
  getUserFolderContents,
  getUserFolder,
  getFile,
  renameFile,
};
