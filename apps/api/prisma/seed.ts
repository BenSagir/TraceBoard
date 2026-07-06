import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.mention.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.card.deleteMany();
  await prisma.column.deleteMany();
  await prisma.boardMembership.deleteMany();
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.create({
    data: { email: 'alice@example.com', username: 'alice', name: 'Alice Chen', passwordHash },
  });
  const bob = await prisma.user.create({
    data: { email: 'bob@example.com', username: 'bob', name: 'Bob Martinez', passwordHash },
  });

  const board = await prisma.board.create({ data: { name: 'Product Launch' } });

  await prisma.boardMembership.createMany({
    data: [
      { boardId: board.id, userId: alice.id },
      { boardId: board.id, userId: bob.id },
    ],
  });

  const [todo, inProgress, done] = await Promise.all([
    prisma.column.create({ data: { boardId: board.id, name: 'To Do', order: 0 } }),
    prisma.column.create({ data: { boardId: board.id, name: 'In Progress', order: 1 } }),
    prisma.column.create({ data: { boardId: board.id, name: 'Done', order: 2 } }),
  ]);

  const draftLandingPage = await prisma.card.create({
    data: {
      columnId: todo.id,
      title: 'Draft landing page copy',
      description: 'Write hero section and feature bullets for the launch page.',
      assigneeId: alice.id,
      order: 0,
    },
  });
  await prisma.card.create({
    data: {
      columnId: todo.id,
      title: 'Set up analytics tracking',
      description: 'Add event tracking for the signup funnel.',
      order: 1,
    },
  });
  const paymentsIntegration = await prisma.card.create({
    data: {
      columnId: inProgress.id,
      title: 'Wire up payments API',
      description: 'Integrate Stripe checkout for the launch offer.',
      assigneeId: bob.id,
      order: 0,
    },
  });
  await prisma.card.create({
    data: {
      columnId: done.id,
      title: 'Finalize pricing tiers',
      description: 'Confirm three pricing tiers with finance.',
      assigneeId: alice.id,
      order: 0,
    },
  });

  const comment = await prisma.comment.create({
    data: {
      cardId: paymentsIntegration.id,
      authorId: bob.id,
      body: 'Hey @alice can you double check the pricing copy matches what finance approved before I wire this up?',
    },
  });
  await prisma.mention.create({
    data: { commentId: comment.id, mentionedUserId: alice.id },
  });

  await prisma.comment.create({
    data: {
      cardId: draftLandingPage.id,
      authorId: alice.id,
      body: 'Starting on this today, will share a draft by EOD.',
    },
  });

  console.log('Seed complete.');
  console.log('Demo logins (password: password123):');
  console.log('  alice@example.com  (has an unread mention from Bob)');
  console.log('  bob@example.com    (empty mention feed)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
