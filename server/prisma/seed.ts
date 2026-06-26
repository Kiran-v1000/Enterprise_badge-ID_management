import { PrismaClient, BadgeStatus, BadgeType, EmploymentType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

// ── Permission catalogue ──────────────────────────────────
const PERMISSIONS = [
  'dashboard:read',
  'employee:read',
  'employee:create',
  'employee:update',
  'employee:delete',
  'badge:read',
  'badge:create',
  'badge:update',
  'badge:print',
  'contractor:read',
  'contractor:create',
  'contractor:update',
  'contractor:delete',
  'visitor:read',
  'visitor:create',
  'visitor:update',
  'report:read',
  'admin:manage',
];

// ── Roles → permissions ───────────────────────────────────
const ROLES: Record<string, { label: string; permissions: string[] | '*' }> = {
  ADMIN: { label: 'Administrator', permissions: '*' },
  SECURITY: {
    label: 'Security Officer',
    permissions: ['dashboard:read', 'badge:read', 'badge:update', 'badge:print', 'employee:read', 'contractor:read', 'visitor:read', 'visitor:update', 'report:read'],
  },
  HR: {
    label: 'Human Resources',
    permissions: ['dashboard:read', 'employee:read', 'employee:create', 'employee:update', 'badge:read', 'badge:create', 'contractor:read', 'contractor:create', 'contractor:update', 'visitor:read', 'visitor:create', 'report:read'],
  },
  MANAGER: {
    label: 'Department Manager',
    permissions: ['dashboard:read', 'employee:read', 'badge:read'],
  },
  EMPLOYEE: { label: 'Employee', permissions: ['badge:read'] },
};

function signBadgePayload(data: Record<string, unknown>): string {
  const secret = process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me';
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

async function main() {
  console.log('🌱  Seeding EBIMS…');

  // Permissions
  await Promise.all(
    PERMISSIONS.map((key) =>
      prisma.permission.upsert({ where: { key }, update: {}, create: { key } }),
    ),
  );
  const allPerms = await prisma.permission.findMany();
  const permByKey = new Map(allPerms.map((p) => [p.key, p.id]));

  // Roles
  for (const [name, def] of Object.entries(ROLES)) {
    const role = await prisma.role.upsert({
      where: { name },
      update: { label: def.label },
      create: { name, label: def.label, isSystem: true },
    });
    const keys = def.permissions === '*' ? PERMISSIONS : def.permissions;
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: keys.map((k) => ({ roleId: role.id, permissionId: permByKey.get(k)! })),
      skipDuplicates: true,
    });
  }
  // ADMIN gets the wildcard permission explicitly
  const wildcard = await prisma.permission.upsert({
    where: { key: '*' },
    update: {},
    create: { key: '*', description: 'Full access' },
  });
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
  await prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId: adminRole.id, permissionId: wildcard.id } },
    update: {},
    create: { roleId: adminRole.id, permissionId: wildcard.id },
  });

  // Demo users
  const passwordHash = await bcrypt.hash('Admin@123', 12);
  const securityRole = await prisma.role.findUniqueOrThrow({ where: { name: 'SECURITY' } });
  const hrRole = await prisma.role.findUniqueOrThrow({ where: { name: 'HR' } });

  await prisma.user.upsert({
    where: { email: 'admin@ebims.io' },
    update: {},
    create: { email: 'admin@ebims.io', passwordHash, firstName: 'System', lastName: 'Administrator', roleId: adminRole.id },
  });
  await prisma.user.upsert({
    where: { email: 'security@ebims.io' },
    update: {},
    create: { email: 'security@ebims.io', passwordHash, firstName: 'Sam', lastName: 'Officer', roleId: securityRole.id },
  });
  await prisma.user.upsert({
    where: { email: 'hr@ebims.io' },
    update: {},
    create: { email: 'hr@ebims.io', passwordHash, firstName: 'Hana', lastName: 'Reyes', roleId: hrRole.id },
  });

  // Org structure
  const company = await prisma.company.upsert({
    where: { code: 'HQ' },
    update: {},
    create: { name: 'Helix Global Corp', code: 'HQ' },
  });
  const deptData = [
    { name: 'Engineering', code: 'ENG' },
    { name: 'Security', code: 'SEC' },
    { name: 'Human Resources', code: 'HR' },
    { name: 'Operations', code: 'OPS' },
    { name: 'Finance', code: 'FIN' },
  ];
  const departments = [];
  for (const d of deptData) {
    departments.push(
      await prisma.department.upsert({ where: { code: d.code }, update: {}, create: d }),
    );
  }
  const building = await prisma.building.upsert({
    where: { code: 'BLD-A' },
    update: {},
    create: { name: 'Helix Tower A', code: 'BLD-A', companyId: company.id, address: '1 Helix Plaza' },
  });
  await prisma.location.upsert({
    where: { id: 'seed-loc-1' },
    update: {},
    create: { id: 'seed-loc-1', name: 'Main Lobby', floor: 'G', zone: 'Public', buildingId: building.id },
  });

  // Sample employees + badges
  const firstNames = ['Aarav', 'Mia', 'Liam', 'Sofia', 'Noah', 'Ava', 'Ethan', 'Isla', 'Leo', 'Zara', 'Kai', 'Nina'];
  const lastNames = ['Sharma', 'Chen', 'Patel', 'Garcia', 'Kim', 'Singh', 'Okafor', 'Rossi', 'Haddad', 'Novak'];
  const titles = ['Software Engineer', 'Security Analyst', 'HR Specialist', 'Operations Lead', 'Financial Analyst', 'Product Manager'];

  for (let i = 0; i < 24; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[i % lastNames.length];
    const dept = departments[i % departments.length];
    const code = `EMP${String(1001 + i)}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@helix.io`;

    const employee = await prisma.employee.upsert({
      where: { employeeCode: code },
      update: {},
      create: {
        employeeCode: code,
        firstName: fn,
        lastName: ln,
        email,
        jobTitle: titles[i % titles.length],
        employmentType: i % 7 === 0 ? EmploymentType.CONTRACTOR : EmploymentType.FULL_TIME,
        departmentId: dept.id,
        companyId: company.id,
      },
    });

    // Badge with status spread for a realistic dashboard
    const statusCycle = [
      BadgeStatus.ACTIVE, BadgeStatus.ACTIVE, BadgeStatus.ACTIVE, BadgeStatus.ACTIVE,
      BadgeStatus.EXPIRED, BadgeStatus.LOST, BadgeStatus.DEACTIVATED,
    ];
    const status = statusCycle[i % statusCycle.length];
    const badgeNumber = `EMP-${new Date().getFullYear()}-${100000 + i}`;
    const issueDate = new Date();
    issueDate.setMonth(issueDate.getMonth() - (i % 12)); // spread across the year for the trend chart
    const expiry = new Date(issueDate);
    expiry.setFullYear(expiry.getFullYear() + 1);

    await prisma.badge.upsert({
      where: { badgeNumber },
      update: {},
      create: {
        badgeNumber,
        type: BadgeType.EMPLOYEE,
        status,
        qrPayload: signBadgePayload({ b: badgeNumber, e: employee.id, t: 'EMPLOYEE', x: expiry.getTime() }),
        barcodeValue: badgeNumber,
        issueDate,
        expiryDate: expiry,
        employeeId: employee.id,
      },
    });
  }

  // A couple of contractors + visitors for KPIs
  await prisma.contractor.upsert({
    where: { contractorCode: 'CON-2001' },
    update: {},
    create: {
      contractorCode: 'CON-2001',
      firstName: 'Omar',
      lastName: 'Yusuf',
      vendorName: 'SecureClean Ltd',
      contractStart: new Date(),
      contractEnd: new Date(Date.now() + 90 * 86_400_000),
    },
  });
  await prisma.visitor.create({
    data: { firstName: 'Grace', lastName: 'Lin', company: 'Acme Partners', purpose: 'Vendor meeting', checkedInAt: new Date() },
  });

  console.log('✅  Seed complete.');
  console.log('   Logins (password: Admin@123):');
  console.log('   • admin@ebims.io     (ADMIN)');
  console.log('   • security@ebims.io  (SECURITY)');
  console.log('   • hr@ebims.io        (HR)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
