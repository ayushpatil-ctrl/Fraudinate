# Fraudinate

A financial transaction firewall dashboard for monitoring payment activity, scoring risk, and investigating mule-account networks. Front-end demo with a black and pink glassmorphism interface.

## Features
- Overview metrics: settlement throughput, firewall halts, flagged transactions, detected mule rings
- Live transaction feed with risk scores and `ALLOW` / `HOLD` / `BLOCK` decisions
- Filter tabs for narrowing the feed by decision
- Investigation dossier with risk score, velocity and account metrics, sender-to-receiver flow, and explainable risk signals

## Getting Started
The project is a single HTML file with no dependencies or build step.

## Customization

Theme colors are CSS variables at the top of `fraudinate.html`:

```css
:root {
  --bg: #050405;
  --lavender: #f45f9c;       /* primary accent */
  --lavender-deep: #b8195f;
  --red: #ff4d6d;
  --green: #57d99a;
  --amber: #f0c25f;
}
```

Sample transactions are defined in the `rows` array in the script block at the bottom of the file.

## Note

All data is hardcoded sample data. The project does not connect to any bank, payment system, or fraud-detection backend.

## License

Add a `LICENSE` file and reference it here.
