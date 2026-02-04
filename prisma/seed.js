const path = require('path');
const fs = require('fs');

// Load .env
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
}

const { PrismaClient } = require(path.join(__dirname, '../src/generated/client'));
const prisma = new PrismaClient({ log: ['query'] });

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'demo@awerlain.app' },
    update: {},
    create: {
      email: 'demo@awerlain.app',
      name: 'Demo User',
      persona: 'STUDENT',
      energyLevel: 8
    },
  });
  console.log({ user });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
