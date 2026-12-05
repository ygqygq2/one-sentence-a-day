import { getAllSentences } from "@/lib/data";
import Timeline from "@/components/Timeline";
import TopLikes from "@/components/TopLikes";
import { Box, Grid, GridItem, Heading, Text } from "@chakra-ui/react";
import VisualEffects from "@/components/VisualEffects";

export default async function Home() {
  const sentences = await getAllSentences();

  return (
    <Box h="full" overflow="hidden" bg="transparent">
      <VisualEffects />
      {/* 标题 */}
      <Box
        as="header"
        textAlign="center"
        py={{ base: 3, sm: 4, lg: 6 }}
        bg={{ base: "white", _dark: "gray.800" }}
        shadow="sm"
        position="relative"
        flexShrink={0}
        zIndex={1}
      >
        <Heading
          size={{ base: "lg", sm: "xl", lg: "2xl" }}
          color={{ base: "gray.800", _dark: "white" }}
          mb={{ base: 0.5, sm: 1 }}
        >
          每天一句话
        </Heading>
        <Text fontSize={{ base: "xs", sm: "sm" }} color={{ base: "gray.600", _dark: "gray.400" }}>
          每天随便一句话
        </Text>
      </Box>

      {/* 响应式两列布局 */}
      <Box
        maxW="7xl"
        mx="auto"
        py={{ base: 3, sm: 4 }}
        px={{ base: 3, sm: 4, lg: 8 }}
        flex="1"
        minH={0}
        position="relative"
        zIndex={1}
      >
        <Grid
          templateColumns={{ base: "1fr", lg: "2fr 1fr" }}
          gap={{ base: 3, sm: 4, lg: 6 }}
          h="full"
          bg="transparent"
        >
          {/* 移动端：排行榜在上方 */}
          <GridItem display={{ base: "block", lg: "none" }} h="full" bg="transparent">
            <TopLikes sentences={sentences} />
          </GridItem>

          {/* 时间线 */}
          <GridItem 
            h="full" 
            overflowY="auto"
            bg="transparent"
            css={{
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'transparent',
              },
              '&::-webkit-scrollbar-thumb': {
                background: 'rgba(0, 0, 0, 0.1)',
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-thumb:hover': {
                background: 'rgba(0, 0, 0, 0.2)',
              },
              '_dark': {
                '&::-webkit-scrollbar-thumb': {
                  background: 'rgba(255, 255, 255, 0.1)',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: 'rgba(255, 255, 255, 0.2)',
                },
              },
            }}
          >
            <Timeline initialSentences={sentences} />
          </GridItem>

          {/* 桌面端：排行榜在右侧 */}
          <GridItem display={{ base: "none", lg: "flex" }} h="full" bg="transparent">
            <TopLikes sentences={sentences} />
          </GridItem>
        </Grid>
      </Box>
    </Box>
  );
}
