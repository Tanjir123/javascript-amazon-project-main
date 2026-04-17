import { products } from './data/products.js';

export const cart=[];
export function addToCart(productId)
{
  let matchingItem;

    cart.forEach((CartItem) => {
      if (productId === CartItem.productId) {
        matchingItem = CartItem;
      }
    });

    if (matchingItem) {
      matchingItem.quantity += 1;
    } else {
      let productName;
      products.forEach((product) => {
        if (product.id === productId) {
          productName = product.name;
        }
      });
      cart.push({
        productId: productId,
        productName: productName,
        quantity: 1
      });
    }

}