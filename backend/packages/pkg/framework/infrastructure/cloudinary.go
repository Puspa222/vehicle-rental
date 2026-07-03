package infrastructure

import (
	"context"
	"log"
	"mime/multipart"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/cloudinary/cloudinary-go/v2"
	"github.com/cloudinary/cloudinary-go/v2/api/uploader"
)

type Cloudinary struct {
	logger framework.Logger
	client *cloudinary.Cloudinary
}

func NewCloudinary(logger framework.Logger) *Cloudinary {
	cloudURL := framework.GetEnv().CloudinaryURL
	if cloudURL == "" {
		logger.Fatal("CLOUDINARY_URL not set")
	}

	cld, err := cloudinary.NewFromURL(cloudURL)
	if err != nil {
		log.Fatal("Failed to initialize Cloudinary:", err)
	}

	return &Cloudinary{
		logger: logger,
		client: cld,
	}
}

func (c *Cloudinary) UploadStream(ctx context.Context, file multipart.File) (*uploader.UploadResult, error) {
	uploadRes, err := c.client.Upload.Upload(ctx, file, uploader.UploadParams{
		ResourceType: "auto",
	})
	if err != nil {
		c.logger.Error("Cloudinary upload error:", err)
		return nil, err
	}
	return uploadRes, nil
}
