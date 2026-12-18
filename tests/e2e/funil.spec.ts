import {test,expect} from '@playwright/test';

test('treino mede apenas etapas consentidas e mantém o gabarito privado', async({page})=>{
 const events:{stage:string;session:string;product:string}[]=[];
 await page.route('**/api/funil',async route=>{
   events.push(route.request().postDataJSON());
   await route.fulfill({status:204});
 });
 await page.goto('/etec/colecao#treino');
 const permit=page.getByRole('button',{name:'Permitir medição'});
 await expect(permit).toBeVisible();
 expect(events).toHaveLength(0);
 await permit.click();
 await expect.poll(()=>events.map(e=>e.stage)).toContain('visita');
 await page.locator('input[name="questao-0"]').first().check({force:true});
 await page.getByRole('button',{name:/Terminei/}).click();
 await expect.poll(()=>events.map(e=>e.stage)).toContain('resultado');
 await page.getByText(/Revisar por matéria · conhecer/).click();
 await expect.poll(()=>events.map(e=>e.stage)).toContain('interesse');
 expect(events.map(e=>e.stage).sort()).toEqual(['interesse','resultado','treino','visita']);
 expect(new Set(events.map(e=>e.session)).size).toBe(1);
 for(const e of events){
   expect(Object.keys(e).sort()).toEqual(['product','session','stage']);
   expect(e.product).toBe('etec939');
 }
 await page.getByRole('button',{name:'Desativar medição'}).click();
 await page.reload();
 await expect(permit).toBeVisible();
 expect(events).toHaveLength(4);
});
