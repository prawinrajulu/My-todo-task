import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting Personal Work OS database for production...');

  // Clean all records
  await prisma.activityLog.deleteMany();
  await prisma.timeEntry.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.subtask.deleteMany();
  await prisma.taskLabel.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.recurringTask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.label.deleteMany();
  await prisma.settings.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned successfully. Zero demo/fake records remaining.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
