import request from '../utils/request';
import type { Tag } from '../types/tag';

export const getTags = () => {
  return request({
    url: '/tags',
    method: 'get',
  });
};

export const createTag = (data: Omit<Tag, 'id'>) => {
  return request({
    url: '/tags',
    method: 'post',
    data,
  });
};

export const updateTag = (id: number, data: Partial<Omit<Tag, 'id'>>) => {
  return request({
    url: `/tags/${id}`,
    method: 'put',
    data,
  });
};

export const deleteTag = (id: number) => {
  return request({
    url: `/tags/${id}`,
    method: 'delete',
  });
};