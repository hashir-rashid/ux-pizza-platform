# SliceBot 🍕

**SOFE 4850 – User Experience | Fall 2026 | Ontario Tech University**

SliceBot is a conversational pizza-ordering website developed for the SOFE 4850 User Experience project. Customers can customize pizzas using chat, quick-reply buttons, or voice dictation, then review an illustrated order ticket before confirming pickup or delivery.

The project focuses on creating an intuitive, accessible, and engaging ordering experience through conversational interaction and user-centred design.

## Project Overview

### Target Users

SliceBot is designed for customers who want a quick and convenient way to order pizza online, including users who prefer voice interaction or guided conversations instead of navigating traditional ordering forms.

### Project Goals

- Simplify the pizza-ordering process through a conversational assistant.
- Support both voice and text-based interactions.
- Allow users to customize pizzas and review their selections.
- Provide clear feedback, confirmation, and error recovery.
- Apply UX principles to improve accessibility, usability, and user control.

## Features

- **Conversational Assistant:** A rule-based chatbot guides customers through ordering.
- **Voice and Text Interaction:** Users can type, select quick replies, or use microphone dictation in supported browsers.
- **Pizza Customization:** Choose pizza size, crust, toppings, and quantity.
- **Half-and-Half Toppings:** Customize the left and right halves of a pizza independently.
- **Live Order Ticket:** View updated pizza illustrations and pricing.
- **Saved Recipes:** Save customized pizza recipes for future use.
- **Pickup and Delivery:** Choose an ordering method and provide delivery information when required.
- **Order Editing:** Modify or remove pizzas before confirmation.
- **Bill Splitting:** Divide the total cost between multiple people.
- **Dark Mode:** Switch between light and dark appearances.
- **Order Confirmation:** Review an order summary and receive a simulated receipt.

## Run the App

No installation, external API key, or additional dependencies are required.

### Option 1: Open Directly

1. Download or clone the repository.
2. Extract the ZIP file if necessary.
3. Open `index.html` from the main project folder.
4. Keep all HTML, CSS, and JavaScript files together.

### Option 2: Run a Local Server (Recommended)

Open a terminal in the project folder and run:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, you can alternatively use:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Then open:

http://localhost:8000

Press `Ctrl+C` in the terminal to stop the server.

## A Sample Order

1. Open **Garden Slice**, select **Use this recipe**, then choose **Pickup**.
2. Choose **Left half**, then **Pepperoni**. The illustration and ticket update together. The medium Garden Slice increases from $18.49 to $19.24 before tax.
3. Select **Save recipe** on the ticket and give it a name. The recipe box saves the size, crust, and toppings on each half for a future order.
4. Choose **Done**, **2**, and **Review order**. The pickup ticket totals $43.48 with simulated HST. Split it between three people to see one share of $14.50 and two shares of $14.49.
5. Choose a payment method and confirm the order. The final ticket includes an order reference and estimated preparation time. **Print receipt** opens the browser's print dialog.

## Ordering Controls

- Choose one of three house recipes or create a pizza from scratch.
- Try typing: "large thin crust with mushrooms on the left and pepperoni on the right."
- Toppings cost $1.50 for a whole pizza or $0.75 per half.
- During order review, use **Edit** to change pizza size, crust, toppings, or quantity.
- Add additional pizzas or remove pizzas from a multi-pizza order.
- Use **Dark mode** to switch between light and dark appearances.
- The recipe box and theme preferences use browser storage when available. The current order and delivery details clear on refresh.
- Enable **Spoken replies** to hear the assistant's responses.
- Use **Mic** for dictation in supported browsers. Review the recognized transcript before submitting it.

## UX Design Principles

SliceBot was designed around the following UX principles:

| UX Principle                | Implementation                                                           |
| --------------------------- | ------------------------------------------------------------------------ |
| Visibility of system status | Listening indicators, assistant responses, and updated order information |
| User control                | Users can modify pizza selections before confirming                      |
| Error prevention            | Guided questions, selectable options, and order review                   |
| Error recovery              | Clarification prompts and opportunities to correct inputs                |
| Consistency                 | Consistent interface controls and conversational patterns                |
| Accessibility               | Voice interaction, text input, and visible assistant responses           |
| Feedback                    | Updated illustrations, pricing, and order summaries                      |
| Privacy awareness           | Simulated payments and no requirement for real payment information       |

## Usability Testing

The prototype is intended to be evaluated through usability testing with at least three participants.

Testing should examine:

- Whether users can complete a pizza order.
- Whether the ordering instructions are understandable.
- Whether users can correct mistakes without restarting.
- Whether voice and text interactions are easy to use.
- Whether users understand the final order confirmation.

## Project Team

Developed as a group project for SOFE 4850 – User Experience at Ontario Tech University.

- Hashir Rashid - 100910330
- Yahya Zouhar - 100922007
- Ivan Arudpiragasam - 101011012
