import {cart,removeFromCart,updateDeliveryOption} from './cart.js'
import { products } from './data/products.js'
import { FormatCurrency } from './utilit/formatCurrency.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { deliveryOptions } from './deliveryOption.js';
import  './backend-practice.js';

function renderOrderSummary() {
  let cartSummaryHTML='';

  cart.forEach((cartItem) =>{
    const productId=cartItem.productId

    let matchingProduct;
    products.forEach((item) =>{
      if(item.id===productId)
      {
          matchingProduct=item;
      }
    })

    const selectedDeliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
    const deliveryDate = dayjs().add(selectedDeliveryOption.deliveryDays, 'days').format('dddd, MMMM D');

    cartSummaryHTML+=
    `
     <div class="cart-item-container js-cart-item-container-${matchingProduct.id}">
        <div class="delivery-date">
            Delivery date: ${deliveryDate}
        </div>

        <div class="cart-item-details-grid">
            <img class="product-image"
            src="${matchingProduct.image}">

            <div class="cart-item-details">
            <div class="product-name">
                ${matchingProduct.name}
            </div>
            <div class="product-price">
                ${FormatCurrency(matchingProduct.priceCents)}
            </div>
            <div class="product-quantity">
                <span>
                Quantity: <span class="quantity-label" >${cartItem.quantity}</span>
                </span>
                <span class="update-quantity-link link-primary">
                Update
                </span>
                <span class="delete-quantity-link link-primary js-delete-link" data-product-id="${matchingProduct.id}">
                Delete
                </span>
            </div>
            </div>

            <div class="delivery-options">
            <div class="delivery-options-title">
                Choose a delivery option:
            </div>
            ${deliveryOptionsHTML(matchingProduct, cartItem)}
            </div>
        </div>
        </div>

`;});

  document.querySelector('.js-order-summary').innerHTML=cartSummaryHTML;

  document.querySelectorAll('.js-delete-link')
    .forEach((link) => {
      link.addEventListener('click', () => {
        const productId=link.dataset.productId;
        removeFromCart(productId);
        renderOrderSummary();
        renderPaymentSummary();
      });
    });

  document.querySelectorAll('.js-delivery-option')
    .forEach((element) => {
      element.addEventListener('click', () => {
        const productId = element.dataset.productId;
        const deliveryOptionId = element.dataset.deliveryOptionId;

        updateDeliveryOption(productId, deliveryOptionId);
        renderOrderSummary();
        renderPaymentSummary();
      });
    });

  updateCheckoutHeaderCount();
}

function getDeliveryOption(deliveryOptionId) {
  let selectedOption;

  deliveryOptions.forEach((deliveryOption) => {
    if (deliveryOption.id === deliveryOptionId) {
      selectedOption = deliveryOption;
    }
  });

  return selectedOption || deliveryOptions[0];
}

function deliveryOptionsHTML(matchingProduct, cartItem) {
  let html = '';

  deliveryOptions.forEach((deliveryOption) => {
    const deliveryDate = dayjs().add(deliveryOption.deliveryDays, 'days');
    const dateString = deliveryDate.format('dddd, MMMM D');
    const priceString =
      deliveryOption.priceCents === 0
        ? 'FREE Shipping'
        : `$${FormatCurrency(deliveryOption.priceCents)} - Shipping`;
    const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

    html += `
      <div class="delivery-option js-delivery-option" data-product-id="${matchingProduct.id}" data-delivery-option-id="${deliveryOption.id}">
        <input
          type="radio"
          ${isChecked ? 'checked' : ''}
          class="delivery-option-input"
          name="delivery-option-${matchingProduct.id}">
        <div>
          <div class="delivery-option-date">
            ${dateString}
          </div>
          <div class="delivery-option-price">
            ${priceString}
          </div>
        </div>
      </div>`;
  });

  return html;
}

function updateCheckoutHeaderCount() {
  let cartQuantity = 0;

  cart.forEach((cartItem) => {
    cartQuantity += cartItem.quantity;
  });

  const itemText = cartQuantity === 1 ? 'item' : 'items';
  document.querySelector('.js-return-to-home-link').innerHTML = `${cartQuantity} ${itemText}`;
}

function renderPaymentSummary() {
  let totalItems = 0;
  let productsPriceCents = 0;
  let shippingPriceCents = 0;

  cart.forEach((cartItem) => {
    totalItems += cartItem.quantity;

    let matchingProduct;
    products.forEach((product) => {
      if (product.id === cartItem.productId) {
        matchingProduct = product;
      }
    });

    productsPriceCents += matchingProduct.priceCents * cartItem.quantity;

    const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
    shippingPriceCents += deliveryOption.priceCents;
  });

  const totalBeforeTaxCents = productsPriceCents + shippingPriceCents;
  const taxCents = Math.round(totalBeforeTaxCents * 0.1);
  const totalCents = totalBeforeTaxCents + taxCents;

  document.querySelector('.js-payment-summary-items-label').innerHTML = `Items (${totalItems}):`;
  document.querySelector('.js-payment-summary-items-money').innerHTML = `$${FormatCurrency(productsPriceCents)}`;
  document.querySelector('.js-payment-summary-shipping-money').innerHTML = `$${FormatCurrency(shippingPriceCents)}`;
  document.querySelector('.js-payment-summary-before-tax-money').innerHTML = `$${FormatCurrency(totalBeforeTaxCents)}`;
  document.querySelector('.js-payment-summary-tax-money').innerHTML = `$${FormatCurrency(taxCents)}`;
  document.querySelector('.js-payment-summary-total-money').innerHTML = `$${FormatCurrency(totalCents)}`;
}

renderOrderSummary();
renderPaymentSummary();