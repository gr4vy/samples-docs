import { Box, Flex, Text } from '@gr4vy/poutine-react'
import { ORDER, formatPrice } from '@/order'
import { Accordion } from './Accordion'

export const OrderSummary = () => {
  return (
    <Accordion header={<Text as="h2">Order Summary</Text>}>
      <Flex gap={12}>
        <Box
          width={64}
          height={64}
          background="gray40"
          borderRadius="rounded"
        />
        <Box flexGrow={1}>
          <Text>{ORDER.item} (x1)</Text>
          <Text as="strong">{formatPrice(ORDER)}</Text>
        </Box>
      </Flex>
    </Accordion>
  )
}
