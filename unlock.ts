// The paywall. The trunk (foundation skills) is free; one Apple in-app purchase unlocks the red and blue branches.
// Apple requires in-app purchase for unlocking content inside the app; the hands-on course is sold on the website.
//
// PAYWALL_ON stays false for the first TestFlight round, so testers can see everything. The test menu can still
// preview the screen. Until the App Store purchase is connected (it needs a proper build, not Expo Go), buying and
// restoring here are stand-ins: buying unlocks without taking any money, restoring finds nothing.

// Prices agreed with David, 29 Nov: each spoke £4.99, or both for £7.99. Kept cheap on purpose; adjusted as spokes are added.
// Open GI surgery: step 1 (kit overview) is free; course buyers will unlock it with a course code (to build), which Apple
// allows because it can also be bought here.

export const PAYWALL_ON = false;
export type UnlockProduct = 'basic' | 'gi' | 'both';
export const PRODUCTS: Record<UnlockProduct, { id: string; price: string }> = {
  basic: { id: 'uk.co.chasesurgical.branches', price: '£4.99' }, // the red and blue branches of Basic skills
  gi: { id: 'uk.co.chasesurgical.opengi', price: '£4.99' }, // Open GI surgery, skills 2 to 5
  both: { id: 'uk.co.chasesurgical.bothspokes', price: '£7.99' }, // both of the above
};
// IDs must match the products set up in App Store Connect; prices show until the App Store's own (in the buyer's currency) are fetched.
export const UNLOCK_PRODUCT_ID = PRODUCTS.basic.id;
export const UNLOCK_PRICE = PRODUCTS.basic.price;
export const COURSE_DISCOUNT = '£10'; // off the hands-on course, once unlocked

export async function buyUnlock(product: UnlockProduct = 'basic'): Promise<boolean> {
  void product;
  return true; // stand-in: replaced by the App Store purchase
}

export async function restoreUnlock(): Promise<UnlockProduct[]> {
  return []; // stand-in: replaced by asking the App Store for past purchases
}
