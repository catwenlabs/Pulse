package config

import (
	"encoding/json"
	"fmt"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
	"time"
)

type Role string

const (
	RoleWeb       Role = "web"
	RoleScheduler Role = "scheduler"
	RoleWorker    Role = "worker"
	RoleEffect    Role = "effect-worker"
)

var allRoles = []Role{RoleWeb, RoleScheduler, RoleWorker, RoleEffect}

type Config struct {
	HTTPAddr                 string
	DatabaseURL              string
	WebDir                   string
	ImportRoots              []string
	AllowCIDRs               []netip.Prefix
	MasterKey                string
	Roles                    []Role
	EmbeddingProvider        string
	EmbeddingBaseURL         string
	EmbeddingAPIKey          string
	EmbeddingModel           string
	AIProvider               string
	AIBaseURL                string
	AIAPIKey                 string
	AIHeaders                map[string]string
	AIModel                  string
	AITimeout                time.Duration
	AIMaxDigestStories       int
	AIMaxDigestOutputTokens  int
	AIMaxActiveJobs          int
	AIChatMaxInputTokens     int
	AIChatMaxConcurrent      int
	AIChatProviderInputLimit int
	SentryDSN                string
	SentryWebDSN             string
	SentryEnvironment        string
	SentryRelease            string
	SentryTracesSampleRate   float64
}

type LookupEnv func(string) (string, bool)

func Load(lookup LookupEnv) (Config, error) {
	cfg := Config{
		HTTPAddr:                "127.0.0.1:8080",
		DatabaseURL:             "postgres://pulse:pulse@postgres:5432/pulse?sslmode=disable",
		WebDir:                  "/web",
		ImportRoots:             []string{"/data/imports"},
		Roles:                   append([]Role(nil), allRoles...),
		EmbeddingProvider:       "disabled",
		EmbeddingBaseURL:        "",
		EmbeddingModel:          "",
		AIProvider:              "disabled",
		AIBaseURL:               "http://127.0.0.1:11434/v1",
		AIModel:                 "qwen3:8b",
		AITimeout:               2 * time.Minute,
		AIMaxDigestStories:      2000,
		AIMaxDigestOutputTokens: 4096,
		AIMaxActiveJobs:         4,
		AIChatMaxInputTokens:    16000,
		AIChatMaxConcurrent:     4,
		SentryEnvironment:       "development",
		SentryTracesSampleRate:  1.0,
	}

	if value, ok := lookup("PULSE_HTTP_ADDR"); ok && strings.TrimSpace(value) != "" {
		cfg.HTTPAddr = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_DATABASE_URL"); ok && strings.TrimSpace(value) != "" {
		cfg.DatabaseURL = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_WEB_DIR"); ok && strings.TrimSpace(value) != "" {
		cfg.WebDir = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_IMPORT_ROOTS"); ok && strings.TrimSpace(value) != "" {
		cfg.ImportRoots = splitNonEmpty(value)
	}
	if value, ok := lookup("PULSE_ALLOW_CIDRS"); ok && strings.TrimSpace(value) != "" {
		cidrs, err := parseCIDRs(value)
		if err != nil {
			return Config{}, err
		}
		cfg.AllowCIDRs = cidrs
	}
	if value, ok := lookup("PULSE_MASTER_KEY"); ok {
		cfg.MasterKey = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_ROLES"); ok {
		roles, err := parseRoles(value)
		if err != nil {
			return Config{}, err
		}
		cfg.Roles = roles
	}
	if value, ok := lookup("PULSE_EMBEDDING_PROVIDER"); ok {
		cfg.EmbeddingProvider = strings.ToLower(strings.TrimSpace(value))
	}
	if value, ok := lookup("PULSE_EMBEDDING_BASE_URL"); ok && strings.TrimSpace(value) != "" {
		cfg.EmbeddingBaseURL = strings.TrimRight(strings.TrimSpace(value), "/")
	}
	if value, ok := lookup("PULSE_EMBEDDING_API_KEY"); ok {
		cfg.EmbeddingAPIKey = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_EMBEDDING_MODEL"); ok {
		cfg.EmbeddingModel = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_AI_PROVIDER"); ok {
		cfg.AIProvider = strings.ToLower(strings.TrimSpace(value))
	}
	if value, ok := lookup("PULSE_AI_BASE_URL"); ok && strings.TrimSpace(value) != "" {
		cfg.AIBaseURL = strings.TrimRight(strings.TrimSpace(value), "/")
	}
	if value, ok := lookup("PULSE_AI_API_KEY"); ok {
		cfg.AIAPIKey = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_AI_MODEL"); ok {
		cfg.AIModel = strings.TrimSpace(value)
	}
	if value, ok := lookup("PULSE_AI_HEADERS_JSON"); ok && strings.TrimSpace(value) != "" {
		headers, err := parseAIHeaders(value)
		if err != nil {
			return Config{}, err
		}
		cfg.AIHeaders = headers
	}
	if value, ok := lookup("PULSE_AI_TIMEOUT"); ok && strings.TrimSpace(value) != "" {
		timeout, err := time.ParseDuration(strings.TrimSpace(value))
		if err != nil || timeout <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_TIMEOUT: positive duration required")
		}
		cfg.AITimeout = timeout
	}
	if value, ok := lookup("PULSE_AI_MAX_DIGEST_STORIES"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_MAX_DIGEST_STORIES: positive integer required")
		}
		cfg.AIMaxDigestStories = limit
	}
	if value, ok := lookup("PULSE_AI_MAX_DIGEST_OUTPUT_TOKENS"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_MAX_DIGEST_OUTPUT_TOKENS: positive integer required")
		}
		cfg.AIMaxDigestOutputTokens = limit
	}
	if value, ok := lookup("PULSE_AI_MAX_ACTIVE_JOBS"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_MAX_ACTIVE_JOBS: positive integer required")
		}
		cfg.AIMaxActiveJobs = limit
	}
	if value, ok := lookup("PULSE_AI_CHAT_MAX_INPUT_TOKENS"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_CHAT_MAX_INPUT_TOKENS: positive integer required")
		}
		cfg.AIChatMaxInputTokens = limit
	}
	if value, ok := lookup("PULSE_AI_CHAT_MAX_CONCURRENT"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit <= 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_CHAT_MAX_CONCURRENT: positive integer required")
		}
		cfg.AIChatMaxConcurrent = limit
	}
	if value, ok := lookup("PULSE_AI_CHAT_PROVIDER_INPUT_LIMIT"); ok && strings.TrimSpace(value) != "" {
		limit, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || limit < 0 {
			return Config{}, fmt.Errorf("invalid PULSE_AI_CHAT_PROVIDER_INPUT_LIMIT: non-negative integer required")
		}
		cfg.AIChatProviderInputLimit = limit
	}
	if value, ok := lookup("SENTRY_DSN"); ok {
		cfg.SentryDSN = strings.TrimSpace(value)
	}
	if value, ok := lookup("SENTRY_WEB_DSN"); ok && strings.TrimSpace(value) != "" {
		cfg.SentryWebDSN = strings.TrimSpace(value)
	} else if value, ok := lookup("VITE_SENTRY_DSN"); ok && strings.TrimSpace(value) != "" {
		cfg.SentryWebDSN = strings.TrimSpace(value)
	}
	if value, ok := lookup("SENTRY_ENVIRONMENT"); ok && strings.TrimSpace(value) != "" {
		cfg.SentryEnvironment = strings.TrimSpace(value)
	}
	if value, ok := lookup("SENTRY_RELEASE"); ok {
		cfg.SentryRelease = strings.TrimSpace(value)
	}
	if env := strings.ToLower(cfg.SentryEnvironment); env != "development" && env != "local" {
		cfg.SentryTracesSampleRate = 0.1
	}
	if value, ok := lookup("SENTRY_TRACES_SAMPLE_RATE"); ok && strings.TrimSpace(value) != "" {
		rate, err := strconv.ParseFloat(strings.TrimSpace(value), 64)
		if err != nil || rate < 0 || rate > 1 {
			return Config{}, fmt.Errorf("invalid SENTRY_TRACES_SAMPLE_RATE: number between 0 and 1 required")
		}
		cfg.SentryTracesSampleRate = rate
	}
	if cfg.EmbeddingProvider == "" {
		cfg.EmbeddingProvider = "disabled"
	}
	if cfg.EmbeddingProvider != "disabled" && cfg.EmbeddingProvider != "openai-compatible" {
		return Config{}, fmt.Errorf(
			"invalid PULSE_EMBEDDING_PROVIDER: unknown provider %q",
			cfg.EmbeddingProvider,
		)
	}
	if cfg.EmbeddingProvider != "disabled" {
		embeddingURL, err := url.Parse(cfg.EmbeddingBaseURL)
		if err != nil || (embeddingURL.Scheme != "http" && embeddingURL.Scheme != "https") ||
			embeddingURL.Host == "" {
			return Config{}, fmt.Errorf("invalid PULSE_EMBEDDING_BASE_URL: absolute HTTP(S) URL required")
		}
		if cfg.EmbeddingModel == "" {
			return Config{}, fmt.Errorf("invalid PULSE_EMBEDDING_MODEL: model is required")
		}
	}
	if cfg.AIProvider != "disabled" && cfg.AIProvider != "ollama" && cfg.AIProvider != "openai-compatible" {
		return Config{}, fmt.Errorf("invalid PULSE_AI_PROVIDER: unknown provider %q", cfg.AIProvider)
	}
	if cfg.AIProvider != "disabled" {
		aiURL, err := url.Parse(cfg.AIBaseURL)
		if err != nil || (aiURL.Scheme != "http" && aiURL.Scheme != "https") || aiURL.Host == "" {
			return Config{}, fmt.Errorf("invalid PULSE_AI_BASE_URL: absolute HTTP(S) URL required")
		}
		if cfg.AIModel == "" {
			return Config{}, fmt.Errorf("invalid PULSE_AI_MODEL: model is required")
		}
	}

	return cfg, nil
}

func parseAIHeaders(value string) (map[string]string, error) {
	var headers map[string]string
	if err := json.Unmarshal([]byte(value), &headers); err != nil {
		return nil, fmt.Errorf("invalid PULSE_AI_HEADERS_JSON: JSON object required")
	}
	if headers == nil {
		return nil, fmt.Errorf("invalid PULSE_AI_HEADERS_JSON: JSON object required")
	}
	for name, headerValue := range headers {
		if strings.TrimSpace(name) == "" || strings.TrimSpace(headerValue) == "" {
			return nil, fmt.Errorf("invalid PULSE_AI_HEADERS_JSON: header names and values are required")
		}
	}
	return headers, nil
}

func splitNonEmpty(value string) []string {
	var result []string
	for _, part := range strings.Split(value, ",") {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}

func parseCIDRs(value string) ([]netip.Prefix, error) {
	parts := splitNonEmpty(value)
	prefixes := make([]netip.Prefix, 0, len(parts))
	for _, part := range parts {
		prefix, err := netip.ParsePrefix(part)
		if err != nil {
			return nil, fmt.Errorf("invalid PULSE_ALLOW_CIDRS: invalid CIDR %q", part)
		}
		prefixes = append(prefixes, prefix.Masked())
	}
	return prefixes, nil
}

func parseRoles(value string) ([]Role, error) {
	parts := strings.Split(value, ",")
	roles := make([]Role, 0, len(parts))
	seen := make(map[Role]struct{}, len(parts))

	for _, part := range parts {
		role := Role(strings.TrimSpace(part))
		if !isRole(role) {
			return nil, fmt.Errorf("invalid PULSE_ROLES: unknown role %q", role)
		}
		if _, ok := seen[role]; ok {
			continue
		}
		seen[role] = struct{}{}
		roles = append(roles, role)
	}
	if len(roles) == 0 {
		return nil, fmt.Errorf("invalid PULSE_ROLES: at least one role is required")
	}
	return roles, nil
}

func isRole(role Role) bool {
	for _, allowed := range allRoles {
		if role == allowed {
			return true
		}
	}
	return false
}
