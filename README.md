# SliceBot

SliceBot is a conversational pizza-ordering demo for the SOFE 4850 UX project. Customers can build pizzas with chat, quick replies, or dictation, then check the illustrated ticket before confirming pickup or delivery.

## Run the app

Open **index.html** in the main project folder. If you downloaded the ZIP, extract it first. Keep the HTML, CSS and JavaScript files together. No installation or API key is required.

For a local web address, run `python3 -m http.server 8000 --bind 127.0.0.1` in this folder and visit `http://localhost:8000`. Press Ctrl+C to stop the server.

## A sample order

1. Open **Garden Slice**, choose **Use this recipe**, then **Pickup**.
2. Choose **Left half**, then **Pepperoni**. The illustration and ticket update together. The medium Garden Slice goes from $18.49 to $19.24 before tax.
3. Select **Save recipe** on the ticket and give it a name. The recipe box keeps the size, crust and toppings on each half for your next order.
4. Choose **Done**, **2**, and **Review order**. This pickup ticket totals $43.48 with simulated HST. Split it between three people to see one share of $14.50 and two shares of $14.49.
5. Choose a payment method and confirm. The final ticket includes the order reference and estimated time. **Print receipt** opens the browser print dialog.

## Ordering controls

- Choose one of three house recipes or start from scratch. Try typing “large thin crust with mushrooms on the left and pepperoni on the right.” Toppings cost $1.50 for a whole pizza or $0.75 per half.
- During review, use **Edit** on the specific pizza to revise its size, crust, toppings or quantity. Add another pizza to the ticket or remove one from a multi-pizza order.
- **Dark mode** switches between light and dark. SliceBot follows your system appearance until you set a preference. The recipe box and theme use browser storage when available. The current ticket and delivery details clear on refresh.
- **Spoken replies** reads the current and subsequent assistant messages. **Mic** starts dictation in supported browsers. Review the transcript before sending. Microphone input depends on browser permissions and speech-service availability.
- The chat uses a local, rule-based assistant. Delivery costs $3.50. All prices are demo amounts in CAD. Orders, payment and preparation times are simulated. Use fictional delivery details.

The design follows the [wireframes](planning/wireframes.svg), [conversation flow](planning/conversation_flow_pizza_ordering_assistant.txt) and [user journey](planning/user_journey_pizza_ordering_assistant.txt).
