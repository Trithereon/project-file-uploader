import { prisma } from "../lib/prisma.js";

// ========= CREATE =========

async function createUser(credentials) {
  const { username, hashedPassword } = credentials;
  return await prisma.user.create({
    data: { username: username, password: hashedPassword },
  });
}

// ========= READ =========

async function getUser(username) {
  return await prisma.user.findUnique({ where: { username: username } });
}
async function getUserById(id) {
  return await prisma.user.findUnique({ where: { id: id } });
}
async function isUsernameTaken(username) {
  if (await getUser(username)) return true;
  return false;
}

// ========= UPDATE =========

// ========= DELETE =========

export default { createUser, getUser, getUserById, isUsernameTaken };
