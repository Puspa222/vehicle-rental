package notification

import (
	"context"
	"fmt"
	"time"

	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/email"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type Service struct {
	emailClient *email.Client
	logger      framework.Logger
}

func NewNotificationService(
	emailClient *email.Client,
	logger framework.Logger,
) *Service {
	return &Service{
		emailClient: emailClient,
		logger:      logger,
	}
}

// 1. Auth / Verification

func (s *Service) SendOTP(ctx context.Context, recipient, otp string) error {
	subject := "Sarathi Verification Code"
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"You requested a verification code for Sarathi.\r\n\r\n"+
			"Your One-Time Password (OTP) is: %s\r\n\r\n"+
			"This code will expire in 4 minutes.\r\n\r\n"+
			"If you did not request this, please ignore this email.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		otp,
	)

	if err := s.emailClient.SendEmail(recipient, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send OTP email: ", err)
		return domainerror.ErrInternal
	}

	return nil
}

func (s *Service) SendForgotPasswordOTP(ctx context.Context, recipient, otp string) error {
	subject := "Sarathi Forgot Password Code"
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"You requested to forgot password in Sarathi.\r\n\r\n"+
			"Your One-Time Password (OTP) is: %s\r\n\r\n"+
			"This code will expire in 4 minutes.\r\n\r\n"+
			"If you did not request this, please ignore this email.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		otp,
	)

	if err := s.emailClient.SendEmail(recipient, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send forgot password OTP email: ", err)
		return domainerror.ErrInternal
	}

	return nil
}

// 2. Booking Events

// SendBookingConfirmedToUser notifies the customer that their booking was successful.
func (s *Service) SendBookingConfirmedToUser(
	ctx context.Context,
	recipientEmail string,
	rentalName string,
	vehicleName string,
	vehicleNumber string,
	startDate time.Time,
	endDate time.Time,
) error {
	subject := fmt.Sprintf("Booking Confirmed - %s", rentalName)
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"Your booking with %s has been confirmed!\r\n\r\n"+
			"Booking Details:\r\n"+
			"- Rental Business: %s\r\n"+
			"- Vehicle: %s (%s)\r\n"+
			"- Duration: %s to %s\r\n\r\n"+
			"Thank you for choosing Sarathi!\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		rentalName,
		rentalName,
		vehicleName,
		vehicleNumber,
		startDate.Format("Jan 02, 2006 15:04"),
		endDate.Format("Jan 02, 2006 15:04"),
	)

	if err := s.emailClient.SendEmail(recipientEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send user booking confirmation email: ", err)
		return domainerror.ErrInternal
	}
	return nil
}

// SendBookingConfirmedToOwner notifies the business owner of a new booking.
func (s *Service) SendBookingConfirmedToOwner(
	ctx context.Context,
	ownerEmail string,
	userName string,
	vehicleName string,
	vehicleNumber string,
	startDate time.Time,
	endDate time.Time,
	paymentAmount float64,
) error {
	subject := "New Booking Received - Sarathi"
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"You have received a new booking on Sarathi!\r\n\r\n"+
			"Booking Details:\r\n"+
			"- Customer Name: %s\r\n"+
			"- Vehicle: %s (%s)\r\n"+
			"- Duration: %s to %s\r\n"+
			"- Payment Amount: NPR %.2f\r\n\r\n"+
			"Please prepare the vehicle for the scheduled pickup.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		userName,
		vehicleName,
		vehicleNumber,
		startDate.Format("Jan 02, 2006 15:04"),
		endDate.Format("Jan 02, 2006 15:04"),
		paymentAmount,
	)

	if err := s.emailClient.SendEmail(ownerEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send owner booking email: ", err)
		return domainerror.ErrInternal
	}
	return nil
}

func (s *Service) SendRideCompletedNotice(ctx context.Context, recipient, bookingID string) error {
	subject := "Ride Completed - Sarathi"
	body := fmt.Sprintf("Your ride for booking (#%s) is completed. Thank you for riding with us!", bookingID)

	return s.emailClient.SendEmail(recipient, subject, body)
}

// 3. Business Registration Events

// SendBusinessRegistrationToAdmin notifies the platform admin when a business owner registers.
func (s *Service) SendBusinessRegistrationToAdmin(
	ctx context.Context,
	adminEmail string,
	businessName string,
	ownerName string,
) error {
	subject := fmt.Sprintf("New Business Registration Request: %s", businessName)
	body := fmt.Sprintf(
		"Hello Admin,\r\n\r\n"+
			"A new business rental registration has been submitted for review.\r\n\r\n"+
			"Details:\r\n"+
			"- Business Name: %s\r\n"+
			"- Owner Name: %s\r\n\r\n"+
			"Please log in to the admin portal to review and verify the documents.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi System",
		businessName,
		ownerName,
	)

	if err := s.emailClient.SendEmail(adminEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send admin registration notice: ", err)
		return domainerror.ErrInternal
	}
	return nil
}

// SendRegistrationAcceptedToOwner notifies the owner when admin approves their account.
func (s *Service) SendRegistrationAcceptedToOwner(
	ctx context.Context,
	ownerEmail string,
	businessName string,
) error {
	subject := "Registration Approved - Welcome to Sarathi!"
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"Great news! Your business registration for '%s' has been accepted and verified by Sarathi Admin.\r\n\r\n"+
			"You can now log in to your dashboard, add vehicles, and accept customer bookings.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		businessName,
	)

	if err := s.emailClient.SendEmail(ownerEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send registration accepted email: ", err)
		return domainerror.ErrInternal
	}
	return nil
}

// SendRegistrationRejectedToOwner notifies the owner when admin rejects their registration with reason.
func (s *Service) SendRegistrationRejectedToOwner(
	ctx context.Context,
	ownerEmail string,
	businessName string,
) error {
	subject := "Action Required: Registration Status Update - Sarathi"
	body := fmt.Sprintf(
		"Hello,\r\n\r\n"+
			"Your registration request for '%s' could not be approved at this time.\r\n\r\n"+
			"Please log in to your account, update or re-upload the required details, and resubmit for verification.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team",
		businessName,
	)

	if err := s.emailClient.SendEmail(ownerEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send registration rejected email: ", err)
		return domainerror.ErrInternal
	}
	return nil
}

// SendRegistrationResubmittedToAdmin notifies the admin when an owner resubmits corrected details.
func (s *Service) SendRegistrationResubmittedToAdmin(
	ctx context.Context,
	adminEmail string,
	businessName string,
	ownerName string,
) error {
	subject := fmt.Sprintf("Registration Details Resubmitted: %s", businessName)
	body := fmt.Sprintf(
		"Hello Admin,\r\n\r\n"+
			"The business rental '%s' (Owner: %s) has resubmitted their registration details following a previous rejection.\r\n\r\n"+
			"Please review the updated documents in the admin dashboard.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi System",
		businessName,
		ownerName,
	)

	if err := s.emailClient.SendEmail(adminEmail, subject, body); err != nil {
		s.logger.Error("[notification] Failed to send admin resubmission notice: ", err)
		return domainerror.ErrInternal
	}
	return nil
}
