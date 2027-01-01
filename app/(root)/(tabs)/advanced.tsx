import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import icons from "@/constants/icons";
import { Card } from "@/components/Cards";
import { useRef, useState } from "react";
import NoResults from "@/components/NoResults";
import { getEverythingNews, NewsArticle } from "@/lib/newsApi";
import { endOfLocalDay, startOfLocalDay, toLocalDateString } from "@/lib/dates";
import { useTheme } from "@/context/ThemeContext";

interface QueryTerm {
  id: string;
  operator: "+" | "-" | "AND" | "OR" | "NOT" | "";
  text: string;
}

const SOURCES = [
  { id: "bbc-news", name: "BBC News" },
  { id: "cnn", name: "CNN" },
  { id: "the-verge", name: "The Verge" },
  { id: "techcrunch", name: "TechCrunch" },
  { id: "wired", name: "Wired" },
  { id: "bloomberg", name: "Bloomberg" },
  { id: "reuters", name: "Reuters" },
  { id: "the-wall-street-journal", name: "Wall Street Journal" },
];

const DOMAINS = [
  { id: "bbc.com", name: "BBC" },
  { id: "cnn.com", name: "CNN" },
  { id: "theverge.com", name: "The Verge" },
  { id: "techcrunch.com", name: "TechCrunch" },
  { id: "wired.com", name: "Wired" },
  { id: "bloomberg.com", name: "Bloomberg" },
  { id: "reuters.com", name: "Reuters" },
  { id: "wsj.com", name: "Wall Street Journal" },
];

export default function AdvancedSearch() {
  const { colors } = useTheme();
  const router = useRouter();

  // Query builder
  const [queryTerms, setQueryTerms] = useState<QueryTerm[]>([
    { id: "1", operator: "", text: "" },
  ]);
  const [showOperatorModal, setShowOperatorModal] = useState(false);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);

  const [searchIn, setSearchIn] = useState<"title" | "description" | "content">(
    "title"
  );
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [language, setLanguage] = useState("en");
  const [sortBy, setSortBy] = useState<
    "relevancy" | "popularity" | "publishedAt"
  >("publishedAt");

  // Results
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  const sourcesScrollRef = useRef<ScrollView>(null);
  const domainsScrollRef = useRef<ScrollView>(null);
  const languageScrollRef = useRef<ScrollView>(null);

  const buildQuery = (): string => {
    return queryTerms
      .filter((term) => term.text.trim())
      .map((term) => {
        const text = term.text.includes(" ") ? `"${term.text}"` : term.text;
        if (term.operator === "+") return `+${text}`;
        if (term.operator === "-") return `-${text}`;
        if (term.operator === "NOT") return `NOT ${text}`;
        if (term.operator === "AND" || term.operator === "OR") {
          return `${term.operator} ${text}`;
        }
        return text;
      })
      .join(" ");
  };

  const addQueryTerm = (operator: "+" | "-" | "AND" | "OR" | "NOT" | "") => {
    const newTerm: QueryTerm = {
      id: Date.now().toString(),
      operator,
      text: "",
    };
    setQueryTerms([...queryTerms, newTerm]);
    setShowOperatorModal(false);
  };

  const updateQueryTerm = (id: string, text: string) => {
    setQueryTerms(
      queryTerms.map((term) => (term.id === id ? { ...term, text } : term))
    );
  };

  const removeQueryTerm = (id: string) => {
    if (queryTerms.length > 1) {
      setQueryTerms(queryTerms.filter((term) => term.id !== id));
    }
  };

  const toggleSource = (sourceId: string) => {
    setSelectedSources((prev) =>
      prev.includes(sourceId)
        ? prev.filter((id) => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  const toggleDomain = (domainId: string) => {
    setSelectedDomains((prev) =>
      prev.includes(domainId)
        ? prev.filter((id) => id !== domainId)
        : [...prev, domainId]
    );
  };

  const getMaxFromDate = () => {
    const today = new Date();
    today.setDate(today.getDate() - 30);
    return toLocalDateString(today);
  };

  const getTodayDate = () => {
    return toLocalDateString(new Date());
  };

  const selectFromDate = (date: Date) => {
    setFromDate(toLocalDateString(date));
    setShowFromDatePicker(false);
  };

  const selectToDate = (date: Date) => {
    setToDate(toLocalDateString(date));
    setShowToDatePicker(false);
  };

  const generateDateOptions = () => {
    const dates: Date[] = [];
    const today = new Date();
    for (let i = 0; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date);
    }
    return dates;
  };

  // YYYY-MM-DD strings compare in date order
  const fromDateOptions = () =>
    generateDateOptions().filter(
      (date) => !toDate || toLocalDateString(date) <= toDate
    );

  const toDateOptions = () =>
    generateDateOptions().filter(
      (date) => !fromDate || toLocalDateString(date) >= fromDate
    );

  const handleSearch = async (pageNum: number = 1, append: boolean = false) => {
    const query = buildQuery();
    if (!query.trim()) {
      return;
    }

    try {
      setSearchError(null);
      if (!append) {
        setLoading(true);
        setHasSearched(true);
      } else {
        setLoadingMore(true);
      }

      const params: any = {
        q: query,
        sortBy,
        page: pageNum,
        pageSize: 20,
        language,
      };

      if (searchIn) params.searchIn = searchIn;
      if (selectedSources.length > 0)
        params.sources = selectedSources.join(",");
      if (selectedDomains.length > 0)
        params.domains = selectedDomains.join(",");
      if (fromDate) params.from = startOfLocalDay(fromDate);
      if (toDate) params.to = endOfLocalDay(toDate);

      const result = await getEverythingNews(params);

      setHasMore(result.articles.length > 0);

      if (result.error) {
        // Keep the results already on screen if only a later page failed
        if (!append) {
          setSearchError(result.error);
          setNews([]);
          setTotalResults(0);
        }
        return;
      }

      setTotalResults(result.totalResults);

      if (append) {
        setNews((prev) => [...prev, ...result.articles]);
      } else {
        setNews(result.articles);
        setPage(1);
      }
    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreNews = async () => {
    if (loadingMore || !hasMore || loading) return;

    const nextPage = page + 1;
    setPage(nextPage);
    await handleSearch(nextPage, true);
  };

  const handleCardPress = (article: NewsArticle) => {
    router.push({
      pathname: "/news/[id]",
      params: {
        id: article.url,
        title: article.title,
        description: article.description || "",
        content: article.content || "",
        image: article.urlToImage || "",
        publishedAt: article.publishedAt,
        category: "General",
        author: article.author || "",
        source: article.source.name,
      },
    });
  };

  const resetSearch = () => {
    setQueryTerms([{ id: "1", operator: "", text: "" }]);
    setSearchIn("title");
    setSelectedSources([]);
    setSelectedDomains([]);
    setFromDate("");
    setToDate("");
    setLanguage("en");
    setSortBy("publishedAt");
    setNews([]);
    setHasSearched(false);
    setTotalResults(0);
    setPage(1);
    setHasMore(true);
    setSearchError(null);
    // The default chip is first in each row, so bring it back into view
    [sourcesScrollRef, domainsScrollRef, languageScrollRef].forEach((ref) =>
      ref.current?.scrollTo({ x: 0, animated: true })
    );
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: colors.background }}
      className="h-full"
    >
      <FlatList
        data={news}
        renderItem={({ item }) => (
          <Card
            item={{
              $id: item.url,
              title: item.title,
              description: item.description || "",
              image: item.urlToImage || "",
              publishedAt: item.publishedAt,
              category: "General",
              author: item.author || "",
              source: item.source.name,
            }}
            onPress={() => handleCardPress(item)}
          />
        )}
        keyExtractor={(item, index) => `${item.url}-${index}`}
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="flex gap-5 px-5"
        showsVerticalScrollIndicator={false}
        onEndReached={loadMoreNews}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#0061FF" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#0061FF" className="mt-5" />
          ) : searchError ? (
            <Text
              style={{ color: colors.text }}
              className="text-sm font-rubik text-center px-5 mt-2"
              accessibilityRole="alert"
            >
              Search Failed: {searchError}
            </Text>
          ) : hasSearched ? (
            <NoResults />
          ) : null
        }
        ListHeaderComponent={
          <View className="px-5">
            {/* Header matching other pages */}
            <View className="flex flex-row items-center justify-between mt-5">
              <TouchableOpacity
                onPress={() => router.back()}
                style={{ backgroundColor: colors.card }}
                className="flex flex-row rounded-full size-11 items-center justify-center"
              >
                <Image
                  source={icons.backArrow}
                  className="size-5"
                  style={{ tintColor: colors.textSecondary }}
                />
              </TouchableOpacity>
              <Text
                style={{ color: colors.text }}
                className="text-base font-rubik-medium flex-1 text-center mt-2"
              >
                Advanced Search
              </Text>
              <View className="size-11" />
            </View>

            {/* Query Builder */}
            <View className="mt-5 mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Search Terms
              </Text>
              {queryTerms.map((term, index) => (
                <View key={term.id} className="mb-2">
                  <View className="flex flex-row items-center gap-2">
                    {term.operator && (
                      <View
                        style={{
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        }}
                        className="px-3 py-2 rounded-lg border"
                      >
                        <Text
                          style={{ color: "#0061FF" }}
                          className={`${
                            ["+", "-", ""].includes(term.operator)
                              ? "text-[18px]"
                              : "text-md py-1"
                          } font-rubik-bold`}
                        >
                          {term.operator}
                        </Text>
                      </View>
                    )}
                    <TextInput
                      value={term.text}
                      onChangeText={(text) => updateQueryTerm(term.id, text)}
                      placeholder={
                        index === 0 ? "Enter Search Term" : "Additional Term"
                      }
                      placeholderTextColor={colors.textSecondary}
                      style={{
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        color: colors.text,
                      }}
                      className="flex-1 px-4 py-3 rounded-lg border font-rubik"
                    />
                    {queryTerms.length > 1 && (
                      <TouchableOpacity
                        onPress={() => removeQueryTerm(term.id)}
                        style={{ backgroundColor: "#EF4444" }}
                        className="rounded-full size-10 items-center justify-center"
                      >
                        <Text className="text-white font-rubik-bold text-lg">
                          ×
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}

              <TouchableOpacity
                onPress={() => setShowOperatorModal(true)}
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
                className="mt-2 py-3 px-4 rounded-lg border flex-row items-center justify-center gap-2"
              >
                <Text className="text-primary-300 font-rubik-bold text-lg">
                  +
                </Text>
                <Text
                  style={{ color: colors.text }}
                  className="font-rubik-medium"
                >
                  Add Search Term
                </Text>
              </TouchableOpacity>

              <Text
                style={{ color: colors.textSecondary }}
                className="text-xs font-rubik mt-2"
              >
                Use + to Require, - to Exclude, AND/OR/NOT for Logic
              </Text>
            </View>

            {/* Search In Field */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Search In
              </Text>
              <View className="flex flex-row gap-2">
                {(["title", "description", "content"] as const).map((field) => (
                  <TouchableOpacity
                    key={field}
                    onPress={() => setSearchIn(field)}
                    style={{
                      backgroundColor:
                        searchIn === field ? "#0061FF" : colors.card,
                      borderColor: colors.border,
                    }}
                    className="flex-1 py-3 px-4 rounded-lg border items-center"
                  >
                    <Text
                      style={{
                        color: searchIn === field ? "#FFFFFF" : colors.text,
                      }}
                      className="font-rubik-medium capitalize text-sm mt-1"
                    >
                      {field}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Sources */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Sources
              </Text>
              <ScrollView
                ref={sourcesScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex flex-row"
              >
                <TouchableOpacity
                  onPress={() => setSelectedSources([])}
                  style={{
                    backgroundColor:
                      selectedSources.length === 0 ? "#0061FF" : colors.card,
                    borderColor: colors.border,
                  }}
                  className="mr-2 py-2 px-4 rounded-full border"
                >
                  <Text
                    style={{
                      color:
                        selectedSources.length === 0 ? "#FFFFFF" : colors.text,
                    }}
                    className="font-rubik-medium text-sm mt-1"
                  >
                    All Sources
                  </Text>
                </TouchableOpacity>
                {SOURCES.map((source) => (
                  <TouchableOpacity
                    key={source.id}
                    onPress={() => toggleSource(source.id)}
                    style={{
                      backgroundColor: selectedSources.includes(source.id)
                        ? "#0061FF"
                        : colors.card,
                      borderColor: colors.border,
                    }}
                    className="mr-2 py-2 px-4 rounded-full border"
                  >
                    <Text
                      style={{
                        color: selectedSources.includes(source.id)
                          ? "#FFFFFF"
                          : colors.text,
                      }}
                      className="font-rubik-medium text-sm mt-1"
                    >
                      {source.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {selectedSources.length > 0 && (
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-sm font-rubik mt-3 ml-2"
                >
                  {selectedSources.length} Source(s) Selected
                </Text>
              )}
            </View>

            {/* Domains */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Domains
              </Text>
              <ScrollView
                ref={domainsScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex flex-row"
              >
                <TouchableOpacity
                  onPress={() => setSelectedDomains([])}
                  style={{
                    backgroundColor:
                      selectedDomains.length === 0 ? "#0061FF" : colors.card,
                    borderColor: colors.border,
                  }}
                  className="mr-2 py-2 px-4 rounded-full border"
                >
                  <Text
                    style={{
                      color:
                        selectedDomains.length === 0 ? "#FFFFFF" : colors.text,
                    }}
                    className="font-rubik-medium text-sm mt-1"
                  >
                    All Domains
                  </Text>
                </TouchableOpacity>
                {DOMAINS.map((domain) => (
                  <TouchableOpacity
                    key={domain.id}
                    onPress={() => toggleDomain(domain.id)}
                    style={{
                      backgroundColor: selectedDomains.includes(domain.id)
                        ? "#0061FF"
                        : colors.card,
                      borderColor: colors.border,
                    }}
                    className="mr-2 py-2 px-4 rounded-full border"
                  >
                    <Text
                      style={{
                        color: selectedDomains.includes(domain.id)
                          ? "#FFFFFF"
                          : colors.text,
                      }}
                      className="font-rubik-medium text-sm mt-1"
                    >
                      {domain.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {selectedDomains.length > 0 && (
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-sm font-rubik mt-3 ml-2"
                >
                  {selectedDomains.length} Domain(s) Selected
                </Text>
              )}
            </View>

            {/* Date Range */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Date Range
              </Text>
              <View className="flex flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setShowFromDatePicker(true)}
                  style={{
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  }}
                  className="flex-1 px-4 py-3 rounded-lg border"
                >
                  <Text
                    style={{
                      color: fromDate ? colors.text : colors.textSecondary,
                    }}
                    className="font-rubik"
                  >
                    {fromDate || `From: ${getMaxFromDate()}`}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowToDatePicker(true)}
                  style={{
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  }}
                  className="flex-1 px-4 py-3 rounded-lg border"
                >
                  <Text
                    style={{
                      color: toDate ? colors.text : colors.textSecondary,
                    }}
                    className="font-rubik"
                  >
                    {toDate || `To: ${getTodayDate()}`}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Language */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Language
              </Text>
              <ScrollView
                ref={languageScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex flex-row gap-2"
              >
                {[
                  { code: "en", name: "English" },
                  { code: "es", name: "Spanish" },
                  { code: "fr", name: "French" },
                  { code: "de", name: "German" },
                  { code: "it", name: "Italian" },
                  { code: "pt", name: "Portuguese" },
                ].map((lang) => (
                  <TouchableOpacity
                    key={lang.code}
                    onPress={() => setLanguage(lang.code)}
                    style={{
                      backgroundColor:
                        language === lang.code ? "#0061FF" : colors.card,
                      borderColor: colors.border,
                    }}
                    className="mr-2 py-2 px-4 rounded-full border gap-4"
                  >
                    <Text
                      style={{
                        color: language === lang.code ? "#FFFFFF" : colors.text,
                      }}
                      className="font-rubik-medium text-sm mt-1"
                    >
                      {lang.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Sort By */}
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mb-2"
              >
                Sort By
              </Text>
              <View className="flex flex-row gap-2">
                {(["relevancy", "popularity", "publishedAt"] as const).map(
                  (sort) => (
                    <TouchableOpacity
                      key={sort}
                      onPress={() => setSortBy(sort)}
                      style={{
                        backgroundColor:
                          sortBy === sort ? "#0061FF" : colors.card,
                        borderColor: colors.border,
                      }}
                      className="flex-1 py-3 px-4 rounded-lg border items-center"
                    >
                      <Text
                        style={{
                          color: sortBy === sort ? "#FFFFFF" : colors.text,
                        }}
                        className="font-rubik-medium capitalize text-sm mt-1"
                      >
                        {sort === "publishedAt" ? "Date" : sort}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>

            {/* Action Buttons */}
            <View className="flex flex-row gap-2 mb-4">
              <TouchableOpacity
                onPress={() => handleSearch(1, false)}
                disabled={buildQuery().trim() === "" || loading}
                className={`flex-1 py-4 px-6 rounded-full items-center ${
                  buildQuery().trim() === "" || loading ? "opacity-50" : ""
                }`}
                style={{ backgroundColor: "#0061FF" }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-rubik-bold text-base mt-1">
                    Search
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={resetSearch}
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
                className="py-4 px-6 rounded-full border items-center"
              >
                <Text
                  style={{ color: colors.text }}
                  className="font-rubik-bold text-base mt-1"
                >
                  Reset
                </Text>
              </TouchableOpacity>
            </View>

            {/* Results Count */}
            {hasSearched && !loading && (
              <View
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
                className="p-4 rounded-xl border mb-4"
              >
                <View className="flex flex-row items-center gap-2 mb-2">
                  <Image
                    source={icons.search}
                    className="size-4"
                    style={{ tintColor: "#0061FF" }}
                  />
                  <Text
                    style={{ color: colors.text }}
                    className="text-base font-rubik-bold mt-1"
                  >
                    Search Results
                  </Text>
                </View>
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-sm font-rubik"
                >
                  Query: "{buildQuery()}"
                </Text>
                {totalResults > 0 && (
                  <Text
                    style={{ color: colors.textSecondary }}
                    className="text-xs font-rubik mt-1"
                  >
                    {totalResults.toLocaleString()} Article(s) Found
                  </Text>
                )}
              </View>
            )}
          </View>
        }
      />

      {/* Operator Selection Modal */}
      <Modal
        visible={showOperatorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowOperatorModal(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowOperatorModal(false)}
          className="flex-1 bg-black/50 items-center justify-center"
        >
          <View
            style={{ backgroundColor: colors.card }}
            className="w-80 rounded-2xl p-6"
            onStartShouldSetResponder={() => true}
          >
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold mb-4"
            >
              Select Operator
            </Text>

            {[
              { value: "", label: "None", desc: "Simple Search Term" },
              { value: "+", label: "+ (Must Include)", desc: "Required Term" },
              { value: "-", label: "- (Must Exclude)", desc: "Excluded Term" },
              { value: "AND", label: "AND", desc: "Both Terms Required" },
              { value: "OR", label: "OR", desc: "Either Term Works" },
              { value: "NOT", label: "NOT", desc: "Exclude This Term" },
            ].map((op) => (
              <TouchableOpacity
                key={op.value}
                onPress={() => addQueryTerm(op.value as any)}
                style={{
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                }}
                className="mb-3 p-4 rounded-xl border"
              >
                <Text
                  style={{ color: colors.text }}
                  className="font-rubik-bold mb-1"
                >
                  {op.label}
                </Text>
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-xs font-rubik"
                >
                  {op.desc}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => setShowOperatorModal(false)}
              className="mt-2 py-3 px-6 rounded-full bg-primary-300 items-center"
            >
              <Text className="text-white font-rubik-bold">Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* From Date Picker Modal */}
      <Modal
        visible={showFromDatePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFromDatePicker(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowFromDatePicker(false)}
          className="flex-1 bg-black/50 items-center justify-center"
        >
          <View
            style={{ backgroundColor: colors.card }}
            className="w-80 rounded-2xl p-6 max-h-96"
            onStartShouldSetResponder={() => true}
          >
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold mb-4"
            >
              Select From Date
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {fromDateOptions().map((date) => {
                const dateStr = toLocalDateString(date);
                const displayDate = date.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });
                return (
                  <TouchableOpacity
                    key={dateStr}
                    onPress={() => selectFromDate(date)}
                    style={{
                      backgroundColor:
                        fromDate === dateStr ? "#0061FF" : colors.background,
                      borderColor: colors.border,
                    }}
                    className="mb-2 p-4 rounded-xl border"
                  >
                    <Text
                      style={{
                        color: fromDate === dateStr ? "#FFFFFF" : colors.text,
                      }}
                      className="font-rubik-medium"
                    >
                      {displayDate}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setShowFromDatePicker(false)}
              className="mt-4 py-3 px-6 rounded-full bg-primary-300 items-center"
            >
              <Text className="text-white font-rubik-bold">Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* To Date Picker Modal */}
      <Modal
        visible={showToDatePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowToDatePicker(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowToDatePicker(false)}
          className="flex-1 bg-black/50 items-center justify-center"
        >
          <View
            style={{ backgroundColor: colors.card }}
            className="w-80 rounded-2xl p-6 max-h-96"
            onStartShouldSetResponder={() => true}
          >
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold mb-4"
            >
              Select To Date
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {toDateOptions().map((date) => {
                const dateStr = toLocalDateString(date);
                const displayDate = date.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });
                return (
                  <TouchableOpacity
                    key={dateStr}
                    onPress={() => selectToDate(date)}
                    style={{
                      backgroundColor:
                        toDate === dateStr ? "#0061FF" : colors.background,
                      borderColor: colors.border,
                    }}
                    className="mb-2 p-4 rounded-xl border"
                  >
                    <Text
                      style={{
                        color: toDate === dateStr ? "#FFFFFF" : colors.text,
                      }}
                      className="font-rubik-medium"
                    >
                      {displayDate}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setShowToDatePicker(false)}
              className="mt-4 py-3 px-6 rounded-full bg-primary-300 items-center"
            >
              <Text className="text-white font-rubik-bold">Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
