// src/shared/ui/StatusTag.test.jsx
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { StatusTag } from "./StatusTag.jsx";
test("shows the status text", () => {
    render(<StatusTag status="pending" />);                  // Arrange + Act
    expect(screen.getByText("pending")).toBeInTheDocument(); // Assert
});