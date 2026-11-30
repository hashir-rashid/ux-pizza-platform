# SliceBot

A conversational pizza-ordering prototype based on [the four-screen wireframe](planning/wireframes.svg). Chat, quick replies, and an editable order ticket guide customers through pickup or delivery, pizza customization, review, and confirmation.

## How to run

Open `index.html` in a browser. No installation or API key is required. To serve the project locally, run `python3 -m http.server 8000` from this folder and open http://localhost:8000.

## Try an order

Choose **Pickup**, type **large thin crust with pepperoni**, then **remove pepperoni and add mushrooms**. Choose **Done**, select a quantity, and review the order. Choose a payment method and explicitly confirm. For delivery, enter fictional address and contact details. The ticket updates prices, delivery fees and simulated HST as you go.

Microphone input uses browser speech recognition where available and lets you review the transcript before sending. The avatar uses a rule-based conversation flow. Payment, preparation estimates and order confirmation are simulated. Refreshing clears the session.

## Interactive builder

Start with a favourite recipe or build from scratch. Tap a topping to add it and tap again to remove it. The ticket illustration shows the current pizza, including its relative size, crust thickness and toppings. The progress bar tracks the order from fulfillment through confirmation.
