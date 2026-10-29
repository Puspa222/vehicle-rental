package framework

import (
	"strings"

	"github.com/nil-go/konf"
	"github.com/nil-go/konf/provider/env"
)

type Env struct {
	LogLevel string `konf:"LOG_LEVEL"`

	DBURL string `konf:"DB_URL"`

	DBHost        string `konf:"DB_HOST"`
	MigrateDBHost string `konf:"MIGRATE_DB_HOST"`
	DBPort        string `konf:"DB_PORT"`
	DBName        string `konf:"DB_NAME"`
	DBUser        string `konf:"DB_USER"`
	DBPass        string `konf:"DB_PASS"`
	DBTimeZone    string `konf:"DB_TIMEZONE"`

	MaxMultipartMemory int64 `konf:"MAX_MULTIPART_MEMORY"`

	AccessSecret       string `konf:"ACCESS_SECRET"`
	RefreshSecret      string `konf:"REFRESH_SECRET"`
	OTP_Gmail          string `konf:"OTP_GMAIL"`
	GoogleMailPassword string `konf:"GOOGLE_MAIL_PASSWORD"`
	CloudinaryURL      string `konf:"CLOUDINARY_URL"`

	ValKeyURL string `konf:"VAL_KEY_URL"`

	ReturnURL       string `konf:"RETURN_URL"`
	KhaltiSecretKey string `konf:"KHALTI_SECRET_KEY"`
	KhaltiBaseURL   string `konf:"KHALTI_BASE_URL"`

	GoogleClientID     string `konf:"GOOGLE_CLIENT_ID"`
	GoogleClientSecret string `konf:"GOOGLE_CLIENT_SECRET"`
	GoogleRedirectURI  string `konf:"GOOGLE_REDIRECT_URI"`
	FrontendURL        string `konf:"FRONTEND_URL"`
}

var globalEnv = Env{
	LogLevel:    "info",
	DBPort:      "5432",
	DBTimeZone:  "UTC",
	ReturnURL:   "http://localhost:3000/customer/payment/verify",
	FrontendURL: "http://localhost:5173",
}

func GetEnv() Env {
	return globalEnv
}

func NewEnv(logger Logger) *Env {
	config := konf.New()

	err := config.Load(
		env.New(
			env.WithNameSplitter(func(s string) []string {
				return strings.Split(s, "=")
			}),
		),
	)

	if err != nil {
		logger.Fatalf("error loading configuration: %v", err)
	}

	if err := config.Unmarshal("", &globalEnv); err != nil {
		logger.Fatalf("error unmarshalling configuration: %v", err)
	}

	logger.Debugf("environment loaded")

	return &globalEnv
}
