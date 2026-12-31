package telemetry

import (
	"bytes"
	"context"
	"log/slog"
	"strings"
	"testing"
)

func TestInitDisabledWhenDSNEmpty(t *testing.T) {
	shutdown, err := Init(context.Background(), Options{})
	if err != nil {
		t.Fatalf("Init() error = %v", err)
	}
	if shutdown == nil {
		t.Fatal("Init() returned nil shutdown func")
	}
	shutdown()
}

func TestMultiHandlerFansOutToAllHandlers(t *testing.T) {
	var bufA, bufB bytes.Buffer
	hA := slog.NewTextHandler(&bufA, &slog.HandlerOptions{Level: slog.LevelInfo})
	hB := slog.NewTextHandler(&bufB, &slog.HandlerOptions{Level: slog.LevelWarn})

	logger := slog.New(newMultiHandler(hA, hB)).With("component", "pulse").WithGroup("req")
	logger.Info("info message", "id", "1")
	logger.Warn("warn message", "id", "2")

	if !strings.Contains(bufA.String(), "info message") || !strings.Contains(bufA.String(), "warn message") {
		t.Errorf("bufA missing expected logs: %q", bufA.String())
	}
	if strings.Contains(bufB.String(), "info message") {
		t.Errorf("bufB should not contain info log: %q", bufB.String())
	}
	if !strings.Contains(bufB.String(), "warn message") || !strings.Contains(bufB.String(), "req.id=2") {
		t.Errorf("bufB missing expected warn log: %q", bufB.String())
	}
}
