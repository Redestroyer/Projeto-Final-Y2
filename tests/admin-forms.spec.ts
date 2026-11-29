import { test, expect } from '@playwright/test';

test.describe.configure({ retries: 0, mode: 'serial' });

test.describe('Admin Forms - Professor/Student/Plan Registration', () => {
  test.beforeEach(async ({ page }) => {
    
    await page.goto('/login');

    
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();

    
    await page.fill('input[name="email"]', 'hab2@aluno.ifal.edu.br');
    await page.fill('input[name="password"]', '123456');

    
    await page.click('button[type="submit"]');

    
    await page.waitForURL('/admin');
    await expect(page).toHaveURL(/\/admin/);
  });

  test('Professor registration form - inputs accept typing', async ({ page }) => {
    await page.goto('/admin/professors/new');

    
    await expect(page.locator('input[name="name"]')).toBeVisible();

    
    await page.fill('input[name="name"]', 'Test Professor');
    await expect(page.locator('input[name="name"]')).toHaveValue('Test Professor');

    
    await page.locator('input[name="cpf"]').pressSequentially('12345678901');
    await expect(page.locator('input[name="cpf"]')).toHaveValue('123.456.789-01');

    await page.locator('input[name="birthDate"]').pressSequentially('01011990');
    await expect(page.locator('input[name="birthDate"]')).toHaveValue('01/01/1990');

    await page.locator('input[name="phone"]').pressSequentially('11999999999');
    await expect(page.locator('input[name="phone"]')).toHaveValue('(11) 99999-9999');

    
    await page.fill('input[name="email"]', 'professor@test.com');
    await expect(page.locator('input[name="email"]')).toHaveValue('professor@test.com');

    
    await page.fill('input[name="cref"]', 'CREF 12345-SP');
    await expect(page.locator('input[name="cref"]')).toHaveValue('CREF 12345-SP');

    
    await page.selectOption('select[name="sex"]', 'M');
    await expect(page.locator('select[name="sex"]')).toHaveValue('M');

    await page.selectOption('select[name="specialty"]', 'musculacao');
    await expect(page.locator('select[name="specialty"]')).toHaveValue('musculacao');

    
    await page.uncheck('input[name="isActive"]');
    await expect(page.locator('input[name="isActive"]')).not.toBeChecked();

    await page.check('input[name="isActive"]');
    await expect(page.locator('input[name="isActive"]')).toBeChecked();

    
    const nameInput = page.locator('input[name="name"]');
    await expect(nameInput).not.toBeDisabled();
    await expect(nameInput).not.toHaveAttribute('readonly');
  });

  test('Student registration form - inputs accept typing', async ({ page }) => {
    
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', error => {
      pageErrors.push(error.message);
    });

    await page.goto('/admin/students/new');

    
    await page.waitForTimeout(2000);

    
    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }
    if (pageErrors.length > 0) {
      console.log('Page errors:', pageErrors);
    }

    
    await expect(page.locator('input[name="name"]')).toBeVisible({ timeout: 15000 });

    
    await page.fill('input[name="name"]', 'Test Student');
    await expect(page.locator('input[name="name"]')).toHaveValue('Test Student');

    
    await page.locator('input[name="cpf"]').pressSequentially('98765432100');
    await expect(page.locator('input[name="cpf"]')).toHaveValue('987.654.321-00');

    await page.locator('input[name="birthDate"]').pressSequentially('15051995');
    await expect(page.locator('input[name="birthDate"]')).toHaveValue('15/05/1995');

    await page.locator('input[name="phone"]').pressSequentially('11888888888');
    await expect(page.locator('input[name="phone"]')).toHaveValue('(11) 88888-8888');

    
    await page.fill('input[name="email"]', 'student@test.com');
    await expect(page.locator('input[name="email"]')).toHaveValue('student@test.com');

    
    await page.fill('input[name="address"]', 'Rua Teste, 123, Bairro, Cidade/UF');
    await expect(page.locator('input[name="address"]')).toHaveValue('Rua Teste, 123, Bairro, Cidade/UF');

    
    await page.fill('input[name="emergencyContact"]', 'Mãe - (11) 77777-7777');
    await expect(page.locator('input[name="emergencyContact"]')).toHaveValue('Mãe - (11) 77777-7777');

    
    await page.fill('textarea[name="medicalNotes"]', 'Nenhuma alergia ou restrição');
    await expect(page.locator('textarea[name="medicalNotes"]')).toHaveValue('Nenhuma alergia ou restrição');

    
    await page.waitForTimeout(1000);

    
    const nameInput = page.locator('input[name="name"]');
    await expect(nameInput).not.toBeDisabled();
    await expect(nameInput).not.toHaveAttribute('readonly');
  });

  test('Plan registration form - inputs accept typing', async ({ page }) => {
    await page.goto('/admin/plans/new');

    
    await expect(page.locator('input[name="name"]')).toBeVisible();

    
    await page.fill('input[name="name"]', 'Plano Teste');
    await expect(page.locator('input[name="name"]')).toHaveValue('Plano Teste');

    
    await page.fill('input[name="price"]', '149.90');
    
    await expect(page.locator('input[name="price"]')).toHaveValue('149.9');

    await page.fill('input[name="durationMonths"]', '12');
    await expect(page.locator('input[name="durationMonths"]')).toHaveValue('12');

    await page.fill('input[name="dueDay"]', '10');
    await expect(page.locator('input[name="dueDay"]')).toHaveValue('10');

    
    await page.selectOption('select[name="billingType"]', 'monthly');
    await expect(page.locator('select[name="billingType"]')).toHaveValue('monthly');

    
    await page.fill('textarea[name="description"]', 'Plano de teste para verificar inputs');
    await expect(page.locator('textarea[name="description"]')).toHaveValue('Plano de teste para verificar inputs');

    
    await page.uncheck('input[name="isActive"]');
    await expect(page.locator('input[name="isActive"]')).not.toBeChecked();

    await page.check('input[name="isActive"]');
    await expect(page.locator('input[name="isActive"]')).toBeChecked();

    
    const nameInput = page.locator('input[name="name"]');
    await expect(nameInput).not.toBeDisabled();
    await expect(nameInput).not.toHaveAttribute('readonly');
  });

  test('Check for pointer-events-none or overlay issues', async ({ page }) => {
    await page.goto('/admin/professors/new');

    
    const overlays = await page.locator('[style*="pointer-events: none"], [style*="pointer-events:none"]').count();
    expect(overlays).toBe(0);

    
    const highZIndex = await page.locator('[style*="z-index: 999"], [style*="z-index:1000"], [style*="z-index:9999"]').count();
    

    
    await page.focus('input[name="name"]');
    await expect(page.locator('input[name="name"]')).toBeFocused();

    
    await page.keyboard.type('Test');
    await expect(page.locator('input[name="name"]')).toHaveValue('Test');
  });

  
  function generateTestData(suffix: string) {
    const timestamp = Date.now();
    return {
      professor: {
        name: `Professor Teste ${suffix}`,
        cpf: `529982247${String(timestamp).slice(-2)}`,
        birthDate: '01011980',
        sex: 'M',
        phone: `1199999${String(timestamp).slice(-4)}`,
        cref: `CREF ${String(timestamp).slice(-5)}-SP`,
        specialty: 'musculacao',
        email: `playwright.prof.${timestamp}@test.com`,
        password: 'TestPass123!',
      },
      student: {
        name: `Aluno Teste ${suffix}`,
        cpf: `987654321${String(timestamp).slice(-2)}`,
        birthDate: '15051995',
        sex: 'F',
        phone: `1188888${String(timestamp).slice(-4)}`,
        email: `playwright.student.${timestamp}@test.com`,
        password: 'TestPass123!',
        address: 'Rua Teste, 123, Bairro, Cidade/UF',
        emergencyContact: 'Mãe - (11) 77777-7777',
        medicalNotes: 'Nenhuma restrição',
      },
      plan: {
        name: `Plano Teste ${suffix}`,
        price: '149.90',
        durationMonths: '12',
        dueDay: '10',
        billingType: 'monthly',
        description: 'Plano de teste para verificar submissão',
      }
    };
  }

  test('Verify form submission works - Professor', async ({ page }) => {
    const data = generateTestData('prof');
    await page.goto('/admin/professors/new');

    
    await expect(page.locator('input[name="name"]')).toBeVisible();

    
    await page.fill('input[name="name"]', data.professor.name);
    await page.locator('input[name="cpf"]').pressSequentially(data.professor.cpf);
    await page.locator('input[name="birthDate"]').pressSequentially(data.professor.birthDate);
    await page.selectOption('select[name="sex"]', data.professor.sex);
    await page.locator('input[name="phone"]').pressSequentially(data.professor.phone);
    await page.fill('input[name="cref"]', data.professor.cref);
    await page.selectOption('select[name="specialty"]', data.professor.specialty);
    await page.fill('input[name="email"]', data.professor.email);
    await page.fill('input[name="password"]', data.professor.password);
    await page.check('input[name="isActive"]');

    
    await page.click('button[type="submit"]');

    
    await page.waitForURL('/admin/professors', { timeout: 15000 });
    await expect(page).toHaveURL(/\/admin\/professors/);
  });

  test('Verify form submission works - Student', async ({ page }) => {
    const data = generateTestData('student');
    await page.goto('/admin/students/new');

    
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await page.waitForTimeout(3000); 

    
    await page.fill('input[name="name"]', data.student.name);
    await page.locator('input[name="cpf"]').pressSequentially(data.student.cpf);
    await page.locator('input[name="birthDate"]').pressSequentially(data.student.birthDate);
    await page.selectOption('select[name="sex"]', data.student.sex);
    await page.locator('input[name="phone"]').pressSequentially(data.student.phone);
    await page.fill('input[name="email"]', data.student.email);
    await page.fill('input[name="password"]', data.student.password);
    await page.fill('input[name="address"]', data.student.address);
    await page.fill('input[name="emergencyContact"]', data.student.emergencyContact);
    await page.fill('textarea[name="medicalNotes"]', data.student.medicalNotes);

    
    await page.selectOption('select[name="planId"]', { index: 2 }); 
    await page.selectOption('select[name="professorId"]', { index: 2 }); 
    await page.check('input[name="isActive"]');

    
    await page.click('button[type="submit"]');

    
    await page.waitForURL('/admin/students', { timeout: 15000 });
    await expect(page).toHaveURL(/\/admin\/students/);
  });

  test('Verify form submission works - Plan', async ({ page }) => {
    const data = generateTestData('plan');
    await page.goto('/admin/plans/new');

    
    await expect(page.locator('input[name="name"]')).toBeVisible();

    
    await page.fill('input[name="name"]', data.plan.name);
    await page.fill('input[name="price"]', data.plan.price);
    await page.fill('input[name="durationMonths"]', data.plan.durationMonths);
    await page.fill('input[name="dueDay"]', data.plan.dueDay);
    await page.selectOption('select[name="billingType"]', data.plan.billingType);
    await page.fill('textarea[name="description"]', data.plan.description);
    await page.check('input[name="isActive"]');

    
    await page.click('button[type="submit"]');

    
    await page.waitForURL('/admin/plans', { timeout: 15000 });
    await expect(page).toHaveURL(/\/admin\/plans/);
  });

  test('Professor registration - rejects invalid birth dates', async ({ page }) => {
    await page.goto('/admin/professors/new');
    await expect(page.locator('input[name="name"]')).toBeVisible();

    
    await page.fill('input[name="name"]', 'Test Professor');
    await page.locator('input[name="cpf"]').pressSequentially('12345678901');
    await page.selectOption('select[name="sex"]', 'M');
    await page.locator('input[name="phone"]').pressSequentially('11999999999');
    await page.fill('input[name="cref"]', 'CREF 12345-SP');
    await page.selectOption('select[name="specialty"]', 'musculacao');
    await page.fill('input[name="email"]', 'professor@test.com');
    await page.fill('input[name="password"]', 'TestPass123!');
    await page.check('input[name="isActive"]');

    
    await page.click('button[type="submit"]');
    await expect(page.locator('input[name="birthDate"]')).toHaveAttribute('aria-invalid', 'true');
    
    await expect(page).toHaveURL(/\/admin\/professors\/new/);

    
    await page.locator('input[name="birthDate"]').pressSequentially('0101');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/professors\/new/);

    
    await page.locator('input[name="birthDate"]').fill(''); 
    await page.locator('input[name="birthDate"]').pressSequentially('31022024');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/professors\/new/);

    
    await page.locator('input[name="birthDate"]').fill(''); 
    await page.locator('input[name="birthDate"]').pressSequentially('01011990');
    await page.fill('input[name="email"]', `professor.${Date.now()}@test.com`);
    await page.click('button[type="submit"]');
    
    
    const errorText = await page.locator('text=Data de nascimento inválida').count();
    expect(errorText).toBe(0);
  });

  test('Student registration - rejects invalid birth dates', async ({ page }) => {
    await page.goto('/admin/students/new');
    await expect(page.locator('input[name="name"]')).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(3000); 

    
    await page.fill('input[name="name"]', 'Test Student');
    await page.locator('input[name="cpf"]').pressSequentially('98765432100');
    await page.selectOption('select[name="sex"]', 'F');
    await page.locator('input[name="phone"]').pressSequentially('11888888888');
    await page.fill('input[name="email"]', 'student@test.com');
    await page.fill('input[name="password"]', 'TestPass123!');
    await page.fill('input[name="address"]', 'Rua Teste, 123');
    await page.fill('input[name="emergencyContact"]', 'Mãe - (11) 77777-7777');
    await page.fill('textarea[name="medicalNotes"]', 'Nenhuma');
    await page.selectOption('select[name="planId"]', { index: 2 });
    await page.selectOption('select[name="professorId"]', { index: 2 });
    await page.check('input[name="isActive"]');

    
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/students\/new/);

    
    await page.locator('input[name="birthDate"]').pressSequentially('1505');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/students\/new/);

    
    await page.locator('input[name="birthDate"]').fill('');
    await page.locator('input[name="birthDate"]').pressSequentially('31022024');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/students\/new/);

    
    await page.locator('input[name="birthDate"]').fill('');
    await page.locator('input[name="birthDate"]').pressSequentially('15051995');
    await page.fill('input[name="email"]', `student.${Date.now()}@test.com`);
    await page.click('button[type="submit"]');
    const errorText = await page.locator('text=Data de nascimento inválida').count();
    expect(errorText).toBe(0);
  });
});