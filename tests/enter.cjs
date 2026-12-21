module.exports=async function enter(page){
 await page.locator('#intro').evaluate(b=>{if(!b.hidden)b.click()});
 await page.tap('.resume');
 await page.waitForSelector('#stage:not(.starting)');
};
