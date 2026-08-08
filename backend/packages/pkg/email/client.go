package email

import (
	"crypto/tls"
	"fmt"
	"net/smtp"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type Client struct {
	env    *framework.Env
	logger framework.Logger
}

func NewSMTPClient(env *framework.Env, logger framework.Logger) *Client {
	return &Client{
		env:    env,
		logger: logger,
	}
}

func (s *Client) SendEmail(to, subject, body string) error {
	host := "smtp.gmail.com"
	port := "465"
	address := host + ":" + port

	auth := smtp.PlainAuth("", s.env.OTP_Gmail, s.env.GoogleMailPassword, host)

	message := []byte(fmt.Sprintf(
		"From: Sarathi <%s>\r\n"+
			"To: %s\r\n"+
			"Subject: %s\r\n"+
			"MIME-Version: 1.0\r\n"+
			"Content-Type: text/plain; charset=\"UTF-8\"\r\n"+
			"\r\n"+
			"%s",
		s.env.OTP_Gmail, to, subject, body,
	))

	tlsConfig := &tls.Config{
		InsecureSkipVerify: false,
		ServerName:         host,
	}

	conn, err := tls.Dial("tcp", address, tlsConfig)
	if err != nil {
		s.logger.Error("[email] TLS Dial error: ", err)
		return err
	}
	defer conn.Close()

	client, err := smtp.NewClient(conn, host)
	if err != nil {
		s.logger.Error("[email] SMTP Client error: ", err)
		return err
	}
	defer client.Quit()

	if err = client.Auth(auth); err != nil {
		s.logger.Error("[email] SMTP Auth error: ", err)
		return err
	}

	if err = client.Mail(s.env.OTP_Gmail); err != nil {
		s.logger.Error("[email] SMTP Mail From error: ", err)
		return err
	}

	if err = client.Rcpt(to); err != nil {
		s.logger.Error("[email] SMTP Recipient error: ", err)
		return err
	}

	w, err := client.Data()
	if err != nil {
		s.logger.Error("[email] SMTP Data error: ", err)
		return err
	}

	if _, err = w.Write(message); err != nil {
		s.logger.Error("[email] SMTP Write error: ", err)
		return err
	}

	return w.Close()
}
