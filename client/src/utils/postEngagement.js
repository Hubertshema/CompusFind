const updateItems = (data, itemId, patch) => {
  const update = (item) => {
    if (item.id !== itemId) return item;
    const values = typeof patch === 'function' ? patch(item) : patch;
    return { ...item, ...values };
  };

  if (Array.isArray(data?.pages)) {
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...(page || {}),
        items: (page?.items || []).map(update),
      })),
    };
  }

  if (Array.isArray(data?.items)) {
    return { ...data, items: data.items.map(update) };
  }

  return data;
};

const itemQueryKeys = [['items'], ['my-items'], ['admin-items']];

export const updatePostEngagementCache = (queryClient, postId, patch) => {
  for (const queryKey of itemQueryKeys) {
    queryClient.setQueriesData({ queryKey }, (data) => updateItems(data, postId, patch));
  }

  queryClient.setQueryData(['item', postId], (item) => {
    if (!item) return item;
    const values = typeof patch === 'function' ? patch(item) : patch;
    return { ...item, ...values };
  });
};

export const getPostEngagementSnapshots = (queryClient, postId) => [
  ...itemQueryKeys.flatMap((queryKey) => queryClient.getQueriesData({ queryKey })),
  [['item', postId], queryClient.getQueryData(['item', postId])],
];
