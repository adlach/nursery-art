#!/usr/bin/env python3
"""CLI for processing customer emails through the Big Acrylic email agent.

Usage:
    python run_agent.py
    echo '{"sender":"...", "subject":"...", "body":"..."}' | python run_agent.py --stdin
    python run_agent.py --sender "..." --subject "..." --body "..."

Requires:
    ANTHROPIC_API_KEY environment variable set.
"""

import argparse
import json
import sys

from email_agent import EmailAgent


def print_result(reply) -> None:
    print(f"\n{'=' * 60}")
    print(f"LEVEL:      {reply.level.value}")
    print(f"CONFIDENCE: {reply.confidence:.2f}")
    print(f"SUBJECT:    {reply.subject}")
    print(f"{'=' * 60}")
    print("\nREPLY BODY:")
    print(reply.reply_body)

    if reply.questions_for_human:
        print("\nQUESTIONS FOR HUMAN:")
        for q in reply.questions_for_human:
            print(f"  - {q}")

    if reply.missing_information:
        print("\nMISSING INFORMATION:")
        for m in reply.missing_information:
            print(f"  - {m}")

    if reply.risk_flags:
        print("\nRISK FLAGS:")
        for r in reply.risk_flags:
            print(f"  - {r}")

    if reply.internal_notes:
        print("\nINTERNAL NOTES:")
        for n in reply.internal_notes:
            print(f"  - {n}")

    print(f"{'=' * 60}\n")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Big Acrylic Email Agent — draft customer service replies"
    )
    parser.add_argument("--sender", help="Customer sender address")
    parser.add_argument("--subject", help="Email subject line")
    parser.add_argument("--body", help="Email body text")
    parser.add_argument(
        "--stdin",
        action="store_true",
        help="Read JSON from stdin: {sender, subject, body}",
    )
    parser.add_argument(
        "--json-output",
        action="store_true",
        help="Output raw JSON instead of formatted text",
    )
    args = parser.parse_args()

    if args.stdin:
        data = json.load(sys.stdin)
        sender = data["sender"]
        subject = data["subject"]
        body = data["body"]
    elif args.sender and args.subject and args.body:
        sender = args.sender
        subject = args.subject
        body = args.body
    else:
        # Interactive mode
        print("Big Acrylic Email Agent")
        print("-" * 30)
        sender = input("Customer email/name: ").strip()
        subject = input("Subject: ").strip()
        print("Body (enter '---' on a new line when done):")
        lines = []
        while True:
            line = input()
            if line == "---":
                break
            lines.append(line)
        body = "\n".join(lines)

    agent = EmailAgent()

    print("\nProcessing email...")
    reply = agent.process_email(sender=sender, subject=subject, body=body)

    if args.json_output:
        print(reply.model_dump_json(indent=2))
    else:
        print_result(reply)


if __name__ == "__main__":
    main()
