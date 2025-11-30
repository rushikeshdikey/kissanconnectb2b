-- CreateTable
CREATE TABLE "BulkPricing" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "minQuantity" INTEGER NOT NULL,
    "maxQuantity" INTEGER,
    "pricePerUnit" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BulkPricing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BulkPricing_productId_idx" ON "BulkPricing"("productId");

-- CreateIndex
CREATE INDEX "BulkPricing_minQuantity_idx" ON "BulkPricing"("minQuantity");

-- AddForeignKey
ALTER TABLE "BulkPricing" ADD CONSTRAINT "BulkPricing_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
